import { Compare, FileCard, Steps, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function StoryboardDePreuveDiagram() {
  return <FileCard
    title="Une preuve par scène"
    description="Exemple : le storyboard d'un portail pour syndics, où chaque scène porte une preuve visible."
    legend="Si une scène n'a pas de preuve, coupe-la ou remplace-la."
    ariaLabel="Un storyboard en trois scènes : trois demandes dispersées par mail, appel et message, puis la fiche qui se remplit, puis la gestionnaire qui valide la pièce manquante. Chaque scène a sa preuve annotée : le problème, le passage, la main."
    accent={EM}
    filename="storyboard.md"
    lines={[
      { text: "# Film du portail, trois scènes", tone: "heading" },
      { text: "Scène 1 : trois demandes dispersées" },
      { text: "Preuve : mail, appel, message", tone: "muted" },
      { text: "Scène 2 : la fiche se remplit" },
      { text: "Preuve : une seule fiche à jour", tone: "muted" },
      { text: "Scène 3 : la gestionnaire valide" },
      { text: "Preuve : la pièce manquante vue", tone: "muted" },
    ]}
    annotations={[
      { line: 3, label: "Le problème" },
      { line: 5, label: "Le passage" },
      { line: 7, label: "La main qui valide" },
    ]}
  />;
}





export const b1_s4b_VISUALS = [
  { name: "StoryboardDePreuve", kind: "schema", chapter: "b1-s4b", component: StoryboardDePreuveDiagram },
] as const satisfies readonly HandcraftedVisual[];
