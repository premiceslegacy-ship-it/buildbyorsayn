import { FileCard, Fork, ToolMap, Workflow } from "../kit";

const EM = "#22d96e";

export function RelaisDuDossierDiagram() {
  return <Workflow
    title="Le dossier passe de main en main"
    description="Exemple : un onboarding client traverse quatre métiers, chacun avec son accord."
    legend="Cherche les flèches : c'est là que le travail attend, et que les oublis naissent."
    ariaLabel="Un dossier client passe du marketing à la vente, puis à la production, puis à la finance. À chaque passage, un document est remis, et la finance confirme l'acompte."
    accent={EM}
    actors={["Marketing", "Vente", "Production", "Finance"]}
    steps={[
      { actor: 0, label: "Prospect", tool: "Instagram" },
      { actor: 1, label: "Offre", tool: "Notion", transfer: "fiche" },
      { actor: 2, label: "Pièces", tool: "Figma", transfer: "dossier" },
      { actor: 3, label: "Acompte", tool: "Stripe", transfer: "dossier", humanValidation: true },
    ]}
    accentIndex={3}
  />;
}

export function PasseportDuDossierDiagram() {
  return <FileCard
    title="Le passeport du dossier"
    description="Exemple : la fiche qui voyage avec le dossier pour dire qui l'a, dans quel état."
    legend="Si la ligne du refus est vide, personne ne sait pourquoi le dossier est revenu."
    ariaLabel="Un passeport de dossier indique la version actuelle, remis par la vente, reçu par la production, accepté car les pièces sont complètes et refusé car la date est impossible."
    accent={EM}
    filename="passeport-dossier"
    lines={[
      { text: "Version : actuelle" },
      { text: "Remis par : Vente" },
      { text: "Reçu par : Production" },
      { text: "Accord : pièces complètes" },
      { text: "Refus : date impossible", tone: "heading" },
    ]}
    annotations={[
      { line: 1, label: "Quelle version" },
      { line: 3, label: "Qui l'a maintenant" },
      { line: 5, label: "Pourquoi il revient" },
    ]}
  />;
}




