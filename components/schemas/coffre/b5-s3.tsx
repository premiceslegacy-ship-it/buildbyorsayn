import { Compare, Cycle, Funnel, Steps } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function EntonnoirAvecFuiteDiagram() {
  return <Funnel
    title="Regarde où les personnes sortent"
    description="Dans l'exemple, la plus grande chute arrive quand on demande la pièce."
    legend="La moitié disparaît à l'étape de la pièce."
    ariaLabel="Le parcours passe par l'arrivée, le début du formulaire, l'ajout d'une pièce puis la validation. La moitié des personnes sort à l'ajout de la pièce ; aucun autre chiffre n'est indiqué."
    accent={EM}
    stages={[
      { label: "Arrivent", value: 100, valueLabel: "", detail: "ouvrent le dossier" },
      { label: "Commencent", value: 100, valueLabel: "", detail: "remplissent un champ" },
      { label: "Ajoutent", value: 50, valueLabel: "", detail: "joignent la pièce" },
      { label: "Valident", value: 50, valueLabel: "", detail: "terminent" },
    ]}
    leakIndex={1}
    leakLabel="La moitié s'arrête"
    tool="PostHog"
  />;
}





export const b5_s3_VISUALS = [
  { name: "EntonnoirAvecFuite", kind: "schema", chapter: "b5-s3", component: EntonnoirAvecFuiteDiagram },
] as const satisfies readonly HandcraftedVisual[];
