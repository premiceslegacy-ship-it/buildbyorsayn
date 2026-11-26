import "@/app/landing.css";
import type { Metadata } from "next";
import Link from "next/link";
import { DaRoot } from "@/components/da/DaRoot";
import { DaNav } from "@/components/da/DaNav";
import { DaFooter } from "@/components/da/DaFooter";
import { CitationsIA } from "@/components/da/CitationsIA";
import { SonTitre } from "@/components/da/SonTitre";
import { MotAnime } from "@/components/da/MotAnime";
import { PourQui } from "@/components/da/PourQui";
import { LandingBento } from "@/components/da/LandingBento";
import { PricingSection } from "@/components/da/PricingSection";
import { FreeResourcesTeaser } from "@/components/da/FreeResourcesTeaser";
import { Faq } from "@/components/da/Faq";
import { createClient } from "@/lib/supabase/server";
import { normalizeProfileTier } from "@/lib/mcpAccess";
import { getCheckoutLinks } from "@/lib/checkoutLinks";
import { getSiteOrigin } from "@/lib/siteOrigin";

const PAGE_TITLE = "L'IA va changer le monde. Fais-en un vrai levier business. | BUILD";
const PAGE_DESCRIPTION = "Tout change chaque semaine. Apprends à en faire un service que des entreprises paient, à partir de ce que tu sais faire.";
const SITE_URL = getSiteOrigin();

// Une `openGraph` définie ici remplace celle du layout en entier : on remet donc le site, l'image et la langue.
export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: SITE_URL,
    siteName: "BUILD",
    images: [{ url: "/open-graph-build.png", width: 1200, height: 630, alt: "BUILD by Orsayn" }],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/open-graph-build.png"],
  },
};


export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let tier: string | null = null;
  let accessUnverified = false;
  if (user?.id) {
    // maybeSingle : un profil absent n'est pas une erreur ; une vraie erreur de lecture ne doit jamais ouvrir de carte d'achat.
    const { data: profile, error } = await supabase.from("profiles").select("tier").eq("id", user.id).maybeSingle();
    accessUnverified = Boolean(error);
    tier = normalizeProfileTier(profile?.tier ?? null);
  }

  const links = getCheckoutLinks(user?.id);
  const loggedIn = Boolean(user);
  const start = loggedIn
    ? { href: "/dashboard", label: "Ouvrir mon espace" }
    : { href: "/login?mode=signup", label: "Regarder le bloc 1 gratuitement" };

  return (
    <DaRoot>
      <DaNav loggedIn={loggedIn} />

      <main>
        <section className="hero">
          <div className="wrap hero__txt">
            <h1 className="t-aff t-center hero__titre">
              <span>L&apos;IA va changer le <MotAnime mot="monde" largeur={3.1} objet={1.65} src="/da/titre/planete.png" feutre />.</span>{" "}
              <span><span className="mot">Fais-en un vrai levier</span> <MotAnime mot="business" largeur={4.05} src="/da/titre/sac.png" decale degrade />.</span>
            </h1>
            <p className="t-lede t-center hero__sous">
              Tout change chaque semaine. Apprends à en faire un service que des entreprises paient, à partir de ce que tu sais&nbsp;faire.
            </p>
            <div className="hero__act">
              <Link className="btn btn--p" href={start.href}>{start.label}</Link>
              <a className="btn btn--g" href="#prix">Voir les offres</a>
              <SonTitre />
            </div>
            {loggedIn ? null : <p className="hero__rassure">Sans carte bancaire. Tu regardes, puis tu décides.</p>}
          </div>

          <CitationsIA />
        </section>

        <PourQui />

        <LandingBento />

        <PricingSection tier={tier} links={links} id="prix" unverified={accessUnverified} />

        <FreeResourcesTeaser loggedIn={loggedIn} />

        <Faq />

        <section className="final">
          <div className="wrap">
            <h2 className="t-1 t-center t-1--serre">Le bloc 1 est gratuit.<br /> <span className="mot">Regarde-le aujourd&apos;hui.</span></h2>
            <p className="t-lede t-center">Tu verras vite si BUILD est fait pour toi. Et si c&apos;est le cas, les offres t&apos;attendent juste au-dessus.</p>
            <div className="hero__act">
              <Link className="btn btn--p" href={start.href}>{start.label}</Link>
              <a className="btn btn--g" href="#prix">Voir les offres</a>
            </div>
          </div>
        </section>
      </main>

      <DaFooter loggedIn={loggedIn} />
    </DaRoot>
  );
}
