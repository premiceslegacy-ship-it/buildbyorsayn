import { Fork, ToolMap, Workflow } from "../kit";

const EM = "#22d96e";

export function FederatedBrainDiagramV2() {
  return <ToolMap
    title="Chaque métier garde sa source"
    description="Pour chaque sujet, un seul outil fait foi. L'agent ne les remplace pas."
    legend="Quand deux chiffres se contredisent, tu relis l'outil du métier concerné."
    ariaLabel="Quatre métiers et l'outil qui fait foi : Notion pour la relation commerciale, Google Agenda pour les disponibilités, Stripe pour les paiements, Figma pour les livrables."
    accent={EM}
    groups={[
      { role: "Vente", tools: [{ name: "Notion", description: "La relation client" }] },
      { role: "Planning", tools: [{ name: "Google Agenda", description: "Les disponibilités" }] },
      { role: "Comptabilité", tools: [{ name: "Stripe", description: "Les paiements" }] },
      { role: "Projet", tools: [{ name: "Figma", description: "Les livrables" }] },
    ]}
    accentGroup={0}
  />;
}





export function DesaccordVisibleDiagram() {
  return <Fork
    title="Le désaccord remonte"
    description="Exemple : le commercial promet une date, les opérations disent non."
    legend="L'agent montre l'écart et nomme qui tranche. Il ne choisit pas seul."
    ariaLabel="Deux sources se contredisent sur une date. Le commercial a promis une date, les opérations en confirment une autre. L'agent présente la comparaison et le responsable décide."
    accent={EM}
    situation="Deux dates différentes"
    outcomes={[
      { label: "Date promise", condition: "Donnée par le commercial" },
      { label: "Date possible", condition: "Confirmée par les opérations" },
      { label: "Décision", condition: "Le responsable tranche", recommended: true },
    ]}
  />;
}
