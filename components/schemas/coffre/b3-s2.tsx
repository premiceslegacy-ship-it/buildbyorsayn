import { Compare, FileCard, Rings, Steps, WebPageCompare } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function TitreInterchangeableOuPrecisDiagram() {
  return <Compare
    title="Vague ou précis"
    description="Le titre vague irait à cinq concurrents. Le précis nomme le projet, la zone et la manière."
    legend="Si un concurrent peut signer ton titre tel quel, réécris-le."
    ariaLabel="Deux titres pour une entreprise de rénovation. Vague : des rénovations de qualité, pour tous vos projets, une solution adaptée, contactez-nous. Précis : ta rénovation complète, à Grenoble, avec un seul interlocuteur, et un bouton décrire mon chantier."
    accent={EM}
    beforeTitle="Titre vague"
    afterTitle="Titre précis"
    rows={[
      { before: "Des rénovations de qualité", after: "Ta rénovation complète" },
      { before: "Pour tous vos projets", after: "À Grenoble" },
      { before: "Une solution adaptée", after: "Un seul interlocuteur" },
      { before: "Contactez-nous", after: "Décrire mon chantier" },
    ]}
  />;
}



export function ReferenceDecoupeeDiagram() {
  return <FileCard
    title="Une référence, découpée"
    description="Exemple : une page aimée devient quatre choix visuels nommés, plus ce que tu refuses."
    legend="Tu prélèves des décisions visibles, tu ne copies jamais la page."
    ariaLabel="Une note de référence visuelle en six lignes : densité, beaucoup d'air ; contraste, texte sombre sur fond clair ; typographie, un seul caractère en deux tailles ; mouvement, presque aucun ; anti-référence, les carrousels qui bougent seuls."
    accent={EM}
    filename="reference.md"
    tool="Figma"
    lines={[
      { text: "# Référence : site d'un ébéniste", tone: "heading" },
      { text: "Densité : beaucoup d'air" },
      { text: "Contraste : sombre sur clair" },
      { text: "Typographie : un caractère, deux tailles" },
      { text: "Mouvement : presque aucun" },
      { text: "Refusé : carrousels automatiques", tone: "muted" },
    ]}
    annotations={[
      { line: 2, label: "Combien d'air autour du texte" },
      { line: 4, label: "Un choix que tu peux répéter" },
      { line: 6, label: "L'anti-référence dit ce que tu refuses" },
    ]}
  />;
}



export const b3_s2_VISUALS = [
  { name: "TitreInterchangeableOuPrecis", kind: "schema", chapter: "b3-s2", component: TitreInterchangeableOuPrecisDiagram },
  { name: "ReferenceDecoupee", kind: "schema", chapter: "b3-s2", component: ReferenceDecoupeeDiagram },
] as const satisfies readonly HandcraftedVisual[];
