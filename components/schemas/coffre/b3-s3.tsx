import { Compare, FileCard, Fork, Ladder, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";







export function PlanPuisSessionPropreDiagram() {
  return <Workflow
    title="Penser, valider, puis construire"
    description="Une session prépare le plan sans toucher aux fichiers. Tu tranches. Une session neuve construit."
    legend="La session neuve reçoit le plan final, sans les vingt essais abandonnés."
    ariaLabel="Une première session lit le brief et compare les choix, puis écrit le plan. Tu valides les décisions difficiles à changer. Une nouvelle session reçoit la direction, construit une étape précise, puis la vérifie selon des critères clairs. Ta validation est mise en avant."
    accent={EM}
    actors={["1re session", "Toi", "Session neuve"]}
    accentIndex={2}
    steps={[
      { actor: 0, label: "Comparer", tool: "Claude Code" },
      { actor: 0, label: "Écrire le plan", transfer: "options" },
      { actor: 1, label: "Valider", transfer: "plan", humanValidation: true },
      { actor: 2, label: "Construire", tool: "Codex", transfer: "direction" },
      { actor: 2, label: "Vérifier", transfer: "étape" },
    ]}
  />;
}



export const b3_s3_VISUALS = [
  { name: "PlanPuisSessionPropre", kind: "schema", chapter: "b3-s3", component: PlanPuisSessionPropreDiagram },
] as const satisfies readonly HandcraftedVisual[];
