import { Compare, Fork, Rings, ToolMap } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function QuatrePortesDiagram() {
  return <ToolMap
    title="Quatre portes, quatre rôles"
    description="CLI, API, MCP et skill ne répondent pas à la même question. Sous chaque porte, un exemple réel."
    legend="La connexion donne un accès, le skill une méthode, aucun ne donne une permission."
    ariaLabel="Quatre portes avec un exemple chacune : la CLI de GitHub lance une commande dans le terminal, l'API de Stripe sert de guichet entre deux logiciels, MCP expose les outils de Notion à une IA, un skill de Claude Code décrit la méthode pour s'en servir."
    accent={EM}
    accentGroup={-1}
    groups={[
      { role: "CLI", tools: [{ name: "GitHub", description: "Une commande dans le terminal" }] },
      { role: "API", tools: [{ name: "Stripe", description: "Un guichet entre logiciels" }] },
      { role: "MCP", tools: [{ name: "Notion", description: "Des outils exposés à l'IA" }] },
      { role: "Skill", tools: [{ name: "Claude Code", description: "La méthode pour s'en servir" }] },
    ]}
  />;
}







export const b2_s3_VISUALS = [
  { name: "QuatrePortes", kind: "schema", chapter: "b2-s3", component: QuatrePortesDiagram },
] as const satisfies readonly HandcraftedVisual[];
