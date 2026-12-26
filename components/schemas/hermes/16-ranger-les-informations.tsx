import { Compare, ToolMap, Workflow } from "../kit";

const EM = "#22d96e";



export function SourceEtCopiesDateesDiagram() {
  return <Workflow
    title="Une source, des copies datées"
    description="Exemple : la date du prochain appel vit dans le calendrier, pas dans WhatsApp."
    legend="Avant toute relance, l'agent relit la source au lieu de croire la copie."
    ariaLabel="La date de l'appel est dans Google Agenda. La fiche Notion en garde une copie datée avec un lien. Avant la relance, l'agent relit le calendrier, puis la relance part sur WhatsApp."
    accent={EM}
    actors={["Source", "Copie", "Ton agent"]}
    steps={[
      { actor: 0, label: "Date réelle", tool: "Google Agenda" },
      { actor: 1, label: "Copie datée", tool: "Notion", transfer: "date, lien" },
      { actor: 2, label: "Relecture", tool: "Hermes Agent", transfer: "lien" },
      { actor: 2, label: "Relance", tool: "WhatsApp", transfer: "date relue" },
    ]}
    accentIndex={2}
  />;
}



export function ValeurQuiChangeDiagram() {
  return <Compare
    title="Une valeur change, les copies vieillissent"
    description="Exemple : le prix change dans le CRM, l'ancien montant traîne ailleurs."
    legend="Écris la règle de mise à jour avant de multiplier les copies."
    ariaLabel="Sans règle, le prix change dans le CRM mais l'ancien montant reste dans Notion, Slack et un prompt. Avec une règle, les copies sont marquées à relire et l'agent relit la source avant d'agir."
    accent={EM}
    beforeTitle="Sans règle"
    afterTitle="Avec une règle"
    rows={[
      { before: "Ancien prix resté dans Slack", after: "Copies marquées à relire" },
      { before: "L'agent lit un vieux prompt", after: "Il relit le CRM avant d'agir" },
      { before: "Copie sans date", after: "Copie datée avec son lien" },
    ]}
  />;
}
