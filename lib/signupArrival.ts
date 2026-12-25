/** Ce qui a amené la personne. Écrit une seule fois sur le compte, à sa création, dans `user_metadata.arrivee`. */
export type SignupArrival = {
  reseau: string;
  contenu: string | null;
  page: string;
  hote: string | null;
  le: string;
};

/** Porte l'arrivée d'une page à l'autre quand le navigateur recharge tout. */
export const ARRIVAL_PARAM = "arrivee";
/** Stripe garde 200 caractères au plus, lettres, chiffres, tiret et souligné seulement. */
const REFERENCE_PREFIX = "a_";
const MAX_REFERENCE_LENGTH = 200;

const NETWORKS: [RegExp, string][] = [
  [/^(instagram|ig)$|(^|\.)instagram\.com$/, "instagram"],
  [/^(tiktok|tt)$|(^|\.)tiktok\.com$/, "tiktok"],
  [/^(youtube|yt)$|(^|\.)youtube\.com$|^youtu\.be$/, "youtube"],
  [/^(linkedin|li)$|(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin"],
  [/^(x|twitter)$|(^|\.)(x|twitter)\.com$|^t\.co$/, "x"],
  [/^google$|(^|\.)google\.[a-z.]+$/, "google"],
];

function clean(value: string | null | undefined, limit: number): string | null {
  const text = value?.normalize("NFKD").replace(/\p{M}/gu, "").trim().toLowerCase().replace(/[^a-z0-9._/-]+/g, "-").slice(0, limit);
  return text || null;
}

function externalHost(referrer: string | null | undefined, siteHost: string): string | null {
  if (!referrer || !URL.canParse(referrer)) return null;
  const host = new URL(referrer).hostname.replace(/^www\./, "");
  return host && host !== siteHost.replace(/^www\./, "") ? clean(host, 32) : null;
}

/** L'étiquette du lien gagne sur le site d'où l'on vient : une application ouvre souvent la page sans dire laquelle. */
export function readArrival(url: URL, referrer: string | null | undefined, now = new Date()): SignupArrival {
  const carried = decodeArrival(url.searchParams.get(ARRIVAL_PARAM));
  if (carried) return carried;
  const query = (key: string, limit: number) => clean(url.searchParams.get(key), limit);
  const source = query("utm_source", 24) ?? query("s", 24);
  const hote = externalHost(referrer, url.hostname);
  const named = (value: string | null) => value && NETWORKS.find(([pattern]) => pattern.test(value))?.[1];
  return {
    reseau: named(source) ?? source ?? named(hote) ?? (hote ? "autre" : "direct"),
    contenu: query("utm_content", 32) ?? query("utm_campaign", 32) ?? query("de", 32),
    page: clean(url.pathname, 40) ?? "/",
    hote,
    le: now.toISOString().slice(0, 10),
  };
}

export function encodeArrival({ reseau, contenu, page, hote, le }: SignupArrival): string | null {
  const packed = btoa([reseau, contenu ?? "", page, hote ?? "", le].join("~")).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  const reference = `${REFERENCE_PREFIX}${packed}`;
  return reference.length <= MAX_REFERENCE_LENGTH ? reference : null;
}

export function decodeArrival(reference: string | null | undefined): SignupArrival | null {
  if (!reference?.startsWith(REFERENCE_PREFIX) || reference.length > MAX_REFERENCE_LENGTH) return null;
  try {
    const fields = atob(reference.slice(REFERENCE_PREFIX.length).replaceAll("-", "+").replaceAll("_", "/")).split("~");
    const [reseau, contenu, page, hote, le] = fields;
    if (fields.length !== 5 || !/^[a-z0-9._/-]{1,24}$/.test(reseau) || !/^\/[a-z0-9._/-]*$/.test(page) || !/^\d{4}-\d{2}-\d{2}$/.test(le)) return null;
    return { reseau, contenu: clean(contenu, 32), page: page.slice(0, 40), hote: clean(hote, 32), le };
  } catch {
    return null;
  }
}

let first: SignupArrival | null = null;
/** La première page vue pendant cette visite, gardée en mémoire : rien n'est écrit dans le navigateur. */
export function firstArrival(): SignupArrival {
  return (first ??= readArrival(new URL(window.location.href), document.referrer));
}
