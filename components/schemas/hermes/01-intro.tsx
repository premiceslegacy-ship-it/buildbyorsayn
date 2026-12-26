import { Ladder, Workflow } from "../kit";

const EM = "#22d96e";

export function PremierWorkflowVisibleDiagram() {
  return <Workflow
    title="Du message au suivi"
    description="Exemple : un prospect demande un devis sur Telegram, ton agent prépare et tu corriges le prix."
    legend="Ton agent prépare tout, mais rien ne part avant ta validation."
    ariaLabel="Un prospect envoie une demande de devis sur Telegram. Ton agent prépare la réponse, tu corriges le prix et tu valides, puis ton agent inscrit la prochaine action dans Notion."
    accent={EM}
    actors={["Prospect", "Ton agent", "Toi"]}
    steps={[
      { actor: 0, label: "Devis demandé", tool: "Telegram" },
      { actor: 1, label: "Brouillon prêt", tool: "Hermes Agent", transfer: "message" },
      { actor: 2, label: "Prix corrigé", humanValidation: true, transfer: "brouillon" },
      { actor: 1, label: "Suivi à jour", tool: "Notion", transfer: "accord" },
    ]}
    accentIndex={2}
  />;
}




