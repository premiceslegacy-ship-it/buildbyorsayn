import { Compare, Steps, Workflow } from "../kit";

const EM = "#22d96e";



export function ValiseDuContexteDiagram() {
  return <Compare
    title="Une valise, pas toute la maison"
    description="Exemple de Sofia : elle remplace ses copier‑coller dans le chat par un petit dossier daté."
    legend="Ajoute un fichier seulement quand la tâche du jour en a vraiment besoin."
    ariaLabel="Avant, Sofia colle toutes ses anciennes conversations, une ancienne formule et des règles noyées dans les messages. Après, son dossier contient l'offre actuelle datée, l'ancienne formule retirée et un fichier de règles de réponse."
    accent={EM}
    beforeTitle="Tout dans le chat"
    afterTitle="Le dossier du jour"
    rows={[
      { before: "Toutes les anciennes conversations", after: "L'offre actuelle, datée" },
      { before: "L'ancienne formule encore collée", after: "L'ancienne formule retirée" },
      { before: "Des règles noyées dans les messages", after: "Un fichier de règles de réponse" },
    ]}
  />;
}





export function QuiFaitQuoiIADiagram() {
  return <Workflow
    title="Quatre rôles, une seule décision"
    description="Exemple : préparer une réponse client depuis sa fiche Notion. Chacun son rôle, la décision reste à toi."
    legend="Seule la dernière carte peut engager une personne : elle ne se délègue pas."
    ariaLabel="L'agent, Hermes Agent, prépare le plan ; la connexion MCP ouvre la fiche Notion ; le modèle, Claude, rédige un brouillon ; toi, tu valides l'envoi, mis en avant."
    accent={EM}
    actors={["Agent", "MCP", "Modèle", "Toi"]}
    accentIndex={3}
    steps={[
      { actor: 0, label: "Prépare le plan", tool: "Hermes Agent" },
      { actor: 1, label: "Ouvre la fiche", tool: "Notion", transfer: "le plan" },
      { actor: 2, label: "Rédige", tool: "Claude", transfer: "la fiche" },
      { actor: 3, label: "Valide l'envoi", transfer: "le brouillon", humanValidation: true },
    ]}
  />;
}
