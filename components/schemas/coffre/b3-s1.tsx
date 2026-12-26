import { Curves, Ladder, Steps, WebPage, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function BriefQuatreReponsesDiagram() {
  return <Steps
    title="Le brief en quatre réponses"
    description="Exemple d'un artisan en rénovation : quatre réponses écrites avant toute décision technique."
    legend="S'il manque une réponse, écris « inconnu » au lieu de laisser l'IA choisir."
    ariaLabel="Quatre réponses forment le brief d'un artisan en rénovation : qui, des propriétaires autour de Grenoble ; la scène, une rénovation complète à lancer ; le geste, décrire son chantier ; la preuve, des photos avant et après. Le geste est mis en avant."
    accent={EM}
    accentIndex={2}
    items={[
      { label: "Qui", detail: "Des propriétaires près de Grenoble" },
      { label: "Scène", detail: "Une rénovation complète à lancer" },
      { label: "Geste", detail: "Décrire son chantier" },
      { label: "Preuve", detail: "Photos avant et après" },
    ]}
  />;
}



export function PageRenovationAnnoteeDiagram() {
  return <WebPage
    title="La page avant le framework"
    description="Exemple d'une entreprise de rénovation : chaque bloc répond à une question avant de demander le contact."
    legend="L'artisan corrige cette maquette avant qu'une seule ligne de code existe."
    ariaLabel="Maquette annotée d'une page de rénovation à Grenoble. Le titre nomme la zone et le type de chantier, l'image montre des réalisations autorisées, le déroulé explique la suite, et le bouton ouvre un formulaire court qui prépare le rappel."
    accent={EM}
    page={{
      url: "renovation-grenoble.fr",
      nav: "Rénovation Grenoble",
      eyebrow: "Grenoble et alentours",
      heading: "Rénove à Grenoble sans chercher cinq artisans",
      subtitle: "Un seul interlocuteur du devis à la réception, avec un devis détaillé avant tout engagement.",
      button: "Décrire mon chantier",
      photo: "piece",
      offer: "Devis détaillé avant tout engagement",
    }}
    annotations={[
      { number: 1, target: "heading", label: "La zone et le type de chantier", why: "On voit tout de suite si la page parle de soi : la zone et le chantier sont dans le titre.", alt: "La zone et le type de chantier dans le titre." },
      { number: 2, target: "image", label: "Une scène de chantier", why: "La pièce en rénovation rend le chantier concret avant toute parole.", alt: "Une pièce en cours de rénovation." },
      { number: 3, target: "offer", label: "La précision avant le clic", why: "Le devis détaillé et l'absence d'engagement répondent à « et ensuite ? » avant que la question ne bloque le clic.", alt: "Une frise du déroulé en quatre étapes." },
      { number: 4, target: "button", label: "Un formulaire court, utile au rappel", why: "Juste de quoi te rappeler et préparer le rendez-vous : le reste vient à l'appel.", alt: "Un numéro de téléphone pour ceux qui préfèrent appeler." },
    ]}
  />;
}



export const b3_s1_VISUALS = [
  { name: "BriefQuatreReponses", kind: "schema", chapter: "b3-s1", component: BriefQuatreReponsesDiagram },
  { name: "PageRenovationAnnotee", kind: "maquette", chapter: "b3-s1", component: PageRenovationAnnoteeDiagram },
] as const satisfies readonly HandcraftedVisual[];
