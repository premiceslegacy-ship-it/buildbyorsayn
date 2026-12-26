import { ToolMap } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function UnOutilUnRoleDiagram() {
  return <ToolMap
    title="Un outil par besoin"
    description="Six rôles se rangent en trois gestes, avec un outil principal pour chaque rôle."
    legend="Si tu ne sais pas dire pourquoi un logo est là, il sort de la carte."
    ariaLabel="Trois groupes : chercher et penser avec NotebookLM et Claude ; dessiner et construire avec Figma et Claude Code ; gérer les données et livrer avec Supabase et Vercel. La livraison est mise en avant."
    accent={EM}
    accentGroup={2}
    groups={[
      { role: "Chercher + penser", tools: [{ name: "NotebookLM", description: "Lire tes sources" }, { name: "Claude", description: "Clarifier le projet" }] },
      { role: "Dessiner + construire", tools: [{ name: "Figma", description: "Poser les écrans" }, { name: "Claude Code", description: "Construire l'outil" }] },
      { role: "Données + livrer", tools: [{ name: "Supabase", description: "Garder les données" }, { name: "Vercel", description: "Mettre en ligne" }] },
    ]}
  />;
}

export const intro_2_VISUALS = [
  { name: "UnOutilUnRole", kind: "schema", chapter: "intro-2", component: UnOutilUnRoleDiagram },
] as const satisfies readonly HandcraftedVisual[];
