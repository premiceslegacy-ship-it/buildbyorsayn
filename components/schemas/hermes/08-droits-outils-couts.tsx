import { Rings, Steps, ToolMap, Workflow } from "../kit";

const EM = "#22d96e";



export function TrousseauMinimalDiagram() {
  return <ToolMap
    title="Une clé pour une seule porte"
    description="Exemple : un bot de support lit la documentation, mais n'a ni Stripe, ni GitHub, ni toute ta messagerie."
    legend="La carte de ta chambre d'hôtel n'ouvre ni la cuisine ni la caisse."
    ariaLabel="Quatre portes de service. Support, avec Gmail, est la seule ouverte : le bot lit et prépare. Paiement avec Stripe, Code avec GitHub et Messagerie avec Telegram restent fermés."
    accent={EM}
    groups={[
      { role: "Support", tools: [{ name: "Gmail", description: "Lire et préparer" }] },
      { role: "Paiement", tools: [{ name: "Stripe", description: "Porte fermée" }] },
      { role: "Code", tools: [{ name: "GitHub", description: "Porte fermée" }] },
      { role: "Messagerie", tools: [{ name: "Telegram", description: "Porte fermée" }] },
    ]}
    accentGroup={0}
  />;
}

export function MainAvantLeMondeExterieurDiagram() {
  return <Workflow
    title="Ta main avant la publication"
    description="Ton agent recherche et rédige. Tu valides le texte, le compte et le moment avant que rien ne sorte."
    legend="Si le texte, le compte ou le moment change, ton accord est à refaire."
    ariaLabel="Ton agent recherche le sujet puis rédige un brouillon. Tu valides le texte, le compte et le moment. Seulement ensuite, Instagram publie. L'étape où tu valides est mise en avant."
    accent={EM}
    actors={["Ton agent", "Toi", "Le service"]}
    steps={[
      { actor: 0, label: "Recherche", tool: "Hermes Agent" },
      { actor: 0, label: "Rédaction", tool: "Hermes Agent", transfer: "sources" },
      { actor: 1, label: "Tu valides", humanValidation: true, transfer: "brouillon" },
      { actor: 2, label: "Publication", tool: "Instagram", transfer: "accord" },
    ]}
    accentIndex={2}
  />;
}


