import "@/app/landing.css";
import type { Metadata } from "next";
import Link from "next/link";
import { DaRoot } from "@/components/da/DaRoot";
import { DaNav } from "@/components/da/DaNav";
import { DaFooter } from "@/components/da/DaFooter";
import { CitationsIA } from "@/components/da/CitationsIA";
import { PremierEcran } from "@/components/da/PremierEcran";
import { PourQui } from "@/components/da/PourQui";
import { LandingBento } from "@/components/da/LandingBento";
import { PricingSection } from "@/components/da/PricingSection";
import { FreeResourcesTeaser } from "@/components/da/FreeResourcesTeaser";
import { Faq } from "@/components/da/Faq";
import { createClient } from "@/lib/supabase/server";
import { normalizeProfileTier } from "@/lib/mcpAccess";
import { getCheckoutLinks } from "@/lib/checkoutLinks";
import { getSiteOrigin } from "@/lib/siteOrigin";

const PAGE_TITLE = "Fais payer ce que tu sais déjà faire. | BUILD";
const PAGE_DESCRIPTION = "Tu as un métier, ou des outils et pas de client. BUILD t'apprend à en faire un service avec l'IA, que des entreprises achètent.";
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

  return (
    <DaRoot>
      <DaNav loggedIn={loggedIn} />

      <main>
        <PremierEcran loggedIn={loggedIn} />

        <PourQui />

        <CitationsIA />

        <LandingBento />

        <PricingSection tier={tier} links={links} id="prix" unverified={accessUnverified} />

        <FreeResourcesTeaser loggedIn={loggedIn} />

        <Faq />

        <section className="final">
          <div className="wrap">
            <h2 className="t-1 t-center t-1--serre">Regarde le premier chapitre. <span className="mot">Décide après.</span></h2>
            <p className="t-lede t-center">45 secondes, sans compte ni carte.</p>
            <div className="hero__act">
              {loggedIn ? <Link className="btn btn--p" href="/dashboard">Ouvrir mon espace</Link> : <a className="btn btn--p" href="#premier-ecran">Remonter à la vidéo</a>}
              <a className="btn btn--g" href="#prix">Voir les offres</a>
            </div>
          </div>
        </section>
      </main>

      <DaFooter loggedIn={loggedIn} />
    </DaRoot>
  );
}
