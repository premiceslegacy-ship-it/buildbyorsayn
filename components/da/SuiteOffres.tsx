import type { CheckoutLinks } from "@/lib/pricing";
import { COFFRE_LABEL, FONDATIONS_LABEL } from "@/lib/pricing";
import { getOfferFacts, selectPricingView } from "@/lib/pricingView";
import { PricingBlocks } from "./PricingBlocks";

/**
 * « La suite » : ce qu'un membre gratuit (ou Fondations) voit en finissant un contenu offert.
 * Reprend les cartes d'offre de l'accueil, qui s'adaptent déjà au niveau du compte.
 * Ne s'affiche pas pour qui a déjà tout BUILD.
 */
export function SuiteOffres({ tier, links }: { tier: string | null | undefined; links: CheckoutLinks }) {
  const { blocks } = selectPricingView({ tier });
  if (blocks.includes("owned")) return null;
  const { blocs } = getOfferFacts();
  const fondations = blocks.includes("upgradeCard");

  return (
    <section className="suite" aria-labelledby="suite-titre">
      <div className="sec__tete">
        {fondations ? (
          <h2 className="t-1" id="suite-titre">Tu as {FONDATIONS_LABEL}. <span className="mot">Ouvre {COFFRE_LABEL}.</span></h2>
        ) : (
          <h2 className="t-1" id="suite-titre">Tu as le bloc 1. <span className="mot">Il en reste {blocs - 1}.</span></h2>
        )}
        <p className="t-lede">
          {fondations
            ? "Les blocs du programme, tous les skills d'Orsayn et ton agent IA. Tu paies seulement la différence."
            : `La suite du programme, les skills d'Orsayn et ton agent IA sont dans ${COFFRE_LABEL}. Paiement unique, accès à vie.`}
        </p>
      </div>
      <PricingBlocks tier={tier} links={links} />
    </section>
  );
}
