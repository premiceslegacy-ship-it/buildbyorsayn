import { Chat, WebPage } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function AnatomieOffreClaireDiagram() {
  return <WebPage
    title="L'offre en une page"
    description="Exemple d'offre pour un courtier : chaque partie répond à une question du prospect."
    legend="Le prospect doit pouvoir la raconter sans employer le mot IA."
    ariaLabel="Une page d'offre pour un courtier : le résultat du matin, les dossiers reçus, les relances préparées, la limite d'envoi, le prix après description et un seul bouton."
    accent={EM}
    page={{
      url: "offre",
      nav: "Ton offre",
      eyebrow: "Pour un courtier",
      heading: "Chaque matin, tu vois les pièces manquantes",
      subtitle: "Tu sais qui relancer. La rédaction reste chez toi.",
      button: "Voir l'essai",
      offer: "Prix après le détail",
      screen: { title: "Dossier à relire", rows: [{ left: "Pièce", right: "à demander", state: "warn" }, { left: "Relance", right: "à valider", state: "todo" }, { left: "Rédaction", right: "chez toi", state: "ok" }] },
    }}
    annotations={[
      { number: 1, target: "offer", label: "Prix après le détail", why: "Le prix arrive après la description du travail, sans montant inventé.", alt: "Le prix, visible au bon endroit." },
    ]}
  />;
}





export function ObjectionQuestionDiagram() {
  return <Chat
    title="Une objection cache une question"
    description="« C'est trop cher » peut parler du montant, du travail inclus ou du risque. Tu demandes avant de répondre."
    legend="Tu réponds au vrai frein avec le mécanisme, sans remise ni promesse de gain."
    ariaLabel="Un gérant écrit que c'est trop cher. Tu demandes si le frein est le montant, le travail inclus ou le risque. Il répond le risque, et tu expliques que l'outil prépare tandis que l'équipe garde l'envoi, puis proposes un exemple."
    accent={EM}
    platform="WhatsApp"
    contact="Gérant de restaurant"
    messages={[
      { from: "agent", text: "C'est trop cher pour nous.", time: "10:02" },
      { from: "person", text: "Qu'est-ce qui te semble trop grand : le montant, le travail inclus ou le risque ?", time: "10:04" },
      { from: "agent", text: "Le risque. Que ça réponde seul aux clients.", time: "10:09" },
      { from: "person", text: "L'outil prépare. Ton équipe garde l'envoi et le prix. Je te montre sur un exemple ?", time: "10:11" },
    ]}
    backstageTitle="Ce que tu fais"
    actions={[
      { label: "Tu classes l'objection : le risque" },
      { label: "Tu montres le mécanisme, pas un gain" },
      { label: "Tu proposes une preuve sur un cas" },
    ]}
  />;
}



export const b5_s2_VISUALS = [
  { name: "AnatomieOffreClaire", kind: "schema", chapter: "b5-s2", component: AnatomieOffreClaireDiagram },
  { name: "ObjectionQuestion", kind: "schema", chapter: "b5-s2", component: ObjectionQuestionDiagram },
] as const satisfies readonly HandcraftedVisual[];
