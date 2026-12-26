import { Chat, Fork, Steps } from "../kit";

const EM = "#22d96e";

export function TelegramDevisAvecValidationMockup() {
  return <Chat
    title="Le bot prépare, tu décides"
    description="Un prospect veut un devis pour vendredi : le bot ouvre un dossier et demande ce qui manque."
    legend="Le bot ne promet jamais vendredi, c'est toi qui décides."
    ariaLabel="Sur Telegram, un prospect demande un devis pour vendredi. Le bot demande la surface et l'adresse sans rien promettre. En coulisse, il ouvre un dossier Notion, liste les manques, prépare un brouillon avec son destinataire et attend que tu valides, corriges ou refuses."
    accent={EM}
    platform="Telegram"
    contact="Nouveau prospect"
    messages={[
      { from: "person", text: "Tu peux me faire un devis pour vendredi ?", time: "09:41" },
      { from: "agent", text: "Je prépare ta demande. Il me manque la surface et l'adresse.", time: "09:42" },
      { from: "person", text: "40 m², à Villeurbanne.", time: "09:44" },
    ]}
    backstageTitle="En coulisse"
    actions={[
      { label: "Dossier ouvert", tool: "Notion" },
      { label: "Manques listés", tool: "Hermes Agent" },
      { label: "Brouillon et destinataire" },
      { label: "Valider, corriger, refuser", humanValidation: true },
    ]}
  />;
}





export function TicketQuatreEtatsDiagram() {
  return <Fork
    title="Le ticket garde son état"
    description="Après une coupure, l'état écrit sur le ticket dit si tu peux reprendre ou si tu attends."
    legend="État inconnu ? Tu bloques la suite et tu demandes une vérification."
    ariaLabel="Après une coupure, quatre états possibles du ticket. Préparé : le brouillon attend ta validation. Validé : relis le service avant d'envoyer. Envoyé : ne recommence jamais. Refusé : la raison reste écrite."
    accent={EM}
    situation="Coupure après un clic"
    outcomes={[
      { label: "Préparé", condition: "Le brouillon attend ton accord" },
      { label: "Validé", condition: "Relis le service avant d'envoyer" },
      { label: "Envoyé", condition: "Ne recommence jamais", rejected: true },
      { label: "Refusé", condition: "La raison reste écrite" },
    ]}
  />;
}
