import { FileCard, Steps, Workflow } from "../kit";

const EM = "#22d96e";

export function QuestionsAvantOutilsDiagram() {
  return <Steps
    title="L'outil arrive en dernier"
    description="Exemple : une coach reçoit les mêmes questions chaque soir. Quatre réponses avant de choisir un outil."
    legend="Si une case reste floue, tu n'es pas prêt à choisir l'outil ni les couleurs."
    ariaLabel="Avant l'outil, quatre réponses : la personne, une coach le soir ; le problème, les mêmes questions reviennent ; l'action, prendre rendez-vous ; la preuve, des rendez-vous pris sans message. L'outil vient en cinquième, mis en avant."
    accent={EM}
    accentIndex={4}
    items={[
      { label: "Personne", detail: "Une coach, le soir" },
      { label: "Problème", detail: "Les mêmes questions reviennent" },
      { label: "Action", detail: "Prendre rendez-vous" },
      { label: "Preuve", detail: "Rendez‑vous pris sans message" },
      { label: "Outil", detail: "Choisi en dernier" },
    ]}
  />;
}






