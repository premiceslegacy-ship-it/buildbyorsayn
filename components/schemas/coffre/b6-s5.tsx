import { AdCard, Rings, Steps, WebPage, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function PromesseProduitPreuveDiagram() {
  return <Steps
    title="Trois lignes qui se répondent"
    description="Exemple : la page du tableau de demandes d'Amine, entreprise de nettoyage, alignée avant publication."
    legend="Si la preuve ne couvre pas la promesse, réduis la promesse."
    ariaLabel="Trois lignes à aligner. La promesse : regroupe tes demandes dans un seul tableau. Le produit : le formulaire remplit le tableau. La preuve, mise en avant : une capture de l'écran du tableau."
    accent={EM}
    accentIndex={2}
    items={[
      { label: "Promesse", detail: "Tes demandes dans un seul tableau" },
      { label: "Produit", detail: "Le formulaire remplit le tableau" },
      { label: "Preuve", detail: "La capture de l'écran réel" },
    ]}
  />;
}







export const b6_s5_VISUALS = [
  { name: "PromesseProduitPreuve", kind: "schema", chapter: "b6-s5", component: PromesseProduitPreuveDiagram },
] as const satisfies readonly HandcraftedVisual[];
