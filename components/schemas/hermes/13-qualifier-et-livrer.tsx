import { Chat, FileCard, Fork, Workflow } from "../kit";

const EM = "#22d96e";



export function QuestionsQuiOuvrentUneRouteDiagram() {
  return <Fork
    title="Trois questions changent la route"
    description="Exemple : pour un devis de site, seules certaines questions changent la suite."
    legend="Si la réponse ne change pas la suite, ne la pose pas encore."
    ariaLabel="Pour un devis de site web, l'objectif, le contenu disponible et la date importante changent la route. La couleur préférée ne la change pas et est écartée."
    accent={EM}
    situation="Devis de site web"
    outcomes={[
      { label: "Objectif", condition: "Ce que le site doit faire", recommended: true },
      { label: "Contenu", condition: "Ce qui existe déjà", recommended: true },
      { label: "Date", condition: "Ce qui presse", recommended: true },
      { label: "Couleur", condition: "Ne change pas la route", rejected: true },
    ]}
  />;
}

export function MessageVersFicheCRMDiagram() {
  return <Workflow
    title="Le message nourrit la fiche"
    description="Le message reste dans la messagerie, la fiche garde l'état commercial."
    legend="Le lien vers le message d'origine suit la fiche, pour pouvoir le relire."
    ariaLabel="Un message WhatsApp est lu par l'agent, qui en extrait les faits. Les faits remplissent une fiche Notion avec le lien vers le message. Puis un brouillon de relance est préparé dans Gmail."
    accent={EM}
    actors={["Source", "Agent", "CRM", "Toi"]}
    steps={[
      { actor: 0, label: "Message", tool: "WhatsApp" },
      { actor: 1, label: "Faits extraits", tool: "Hermes Agent", transfer: "message" },
      { actor: 2, label: "Fiche", tool: "Notion", transfer: "faits, lien" },
      { actor: 3, label: "Relance", tool: "Gmail", transfer: "brouillon", humanValidation: true },
    ]}
    accentIndex={2}
  />;
}


