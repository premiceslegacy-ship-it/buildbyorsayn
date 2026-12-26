import { Fork, Steps, Workflow } from "../kit";

const EM = "#22d96e";

export function ParcoursProspectCompletDiagram() {
  return <Workflow
    title="Le prospect garde son histoire"
    description="Un dossier garde son origine du clic sur la publicité à la livraison."
    legend="Chaque outil ajoute ce qu'il sait, sans effacer l'origine."
    ariaLabel="Le dossier passe par cinq moments : il découvre l'offre sur Instagram, fait sa demande par Gmail, échange sur Google Agenda, choisit et paie dans Stripe, puis reçoit son dossier dans Notion."
    accent={EM}
    actors={["Marketing", "Vente", "Rendez-vous", "Paiement", "Client"]}
    steps={[
      { actor: 0, label: "Découvre", tool: "Instagram" },
      { actor: 1, label: "Demande", tool: "Gmail", transfer: "besoin" },
      { actor: 2, label: "Échange", tool: "Google Agenda", transfer: "date" },
      { actor: 3, label: "Choisit", tool: "Stripe", transfer: "accord", humanValidation: true },
      { actor: 4, label: "Reçoit", tool: "Notion", transfer: "dossier" },
    ]}
    accentIndex={3}
  />;
}







export function WorkflowCrossPoleDiagramV2() {
  return <Steps
    title="Le même dossier, cinq ajouts"
    description="Un dossier traverse cinq outils, chacun ajoute une information."
    legend="Aucun outil n'efface ce que le précédent a écrit."
    ariaLabel="Le dossier traverse cinq étapes. La publicité crée le dossier, la demande ajoute le besoin, l'échange ajoute le rendez-vous, le devis ajoute les pièces et le prix, le suivi ajoute la réponse support."
    accent={EM}
    items={[
      { label: "Pub", detail: "Crée le dossier" },
      { label: "Demande", detail: "Ajoute le besoin" },
      { label: "Échange", detail: "Ajoute le rendez-vous" },
      { label: "Devis", detail: "Ajoute pièces et prix" },
      { label: "Suivi", detail: "Ajoute la réponse support" },
    ]}
    accentIndex={0}
  />;
}
