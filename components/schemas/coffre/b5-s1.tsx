import { Compare, FileCard, Ladder } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";







export function PlusPetiteReponseDiagram() {
  return <Ladder
    title="La plus petite réponse utile"
    description="Exemple d'un cabinet de courtage : une pièce expirée sans relance appelle une liste, pas un agent."
    legend="Monte d'une marche seulement si la précédente ne traite pas la cause."
    ariaLabel="Une échelle monte de écrire la règle à liste de pièces, relance programmée puis agent rédacteur. La liste de pièces avec un responsable est mise en avant comme réponse à la cause observée."
    accent={EM}
    accentIndex={1}
    lowLabel="Simple"
    highLabel="Lourd"
    rungs={[
      { label: "Écrire la règle", detail: "Qui relance quelle pièce" },
      { label: "Liste de pièces", detail: "Un responsable par pièce" },
      { label: "Relance programmée", detail: "Un rappel avant l'échéance" },
      { label: "Agent rédacteur", detail: "Attend une preuve d'utilité" },
    ]}
  />;
}

export const b5_s1_VISUALS = [
  { name: "PlusPetiteReponse", kind: "schema", chapter: "b5-s1", component: PlusPetiteReponseDiagram },
] as const satisfies readonly HandcraftedVisual[];
