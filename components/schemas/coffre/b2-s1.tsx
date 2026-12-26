import { Fork, Rings, Steps, ToolMap } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function PorteEntreeOutilDiagram() {
  return <Steps
    title="Quatre questions à l'entrée"
    description="Un nouvel outil entre dans ta stack seulement s'il répond aux quatre, dans cet ordre."
    legend="Une seule réponse floue, et l'outil reste dehors."
    ariaLabel="Quatre questions filtrent chaque outil : son rôle écrit en une phrase, l'opération qu'il améliore, son intégration avec tes données et ton équipe, puis son coût et sa sortie. Le rôle est mis en avant."
    accent={EM}
    accentIndex={0}
    items={[
      { label: "Son rôle", detail: "Écrit en une phrase" },
      { label: "Le gain", detail: "Quelle opération va mieux ?" },
      { label: "L'intégration", detail: "Tes données, ton équipe" },
      { label: "Coût et sortie", detail: "Combien, et comment partir" },
    ]}
  />;
}





export const b2_s1_VISUALS = [
  { name: "PorteEntreeOutil", kind: "schema", chapter: "b2-s1", component: PorteEntreeOutilDiagram },
] as const satisfies readonly HandcraftedVisual[];
