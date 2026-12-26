import { Compare, FileCard, Rings, Steps } from "../kit";

const EM = "#22d96e";



export function DeuxCouloirsMemeTestDiagram() {
  return <Compare
    title="Mêmes cinq entrées, deux méthodes"
    description="Cinq demandes identiques passent par une consigne naïve puis par une méthode structurée."
    legend="Les entrées sont identiques, donc seule la méthode explique l'écart."
    ariaLabel="Les mêmes cinq demandes passent par une consigne naïve et par une méthode structurée. La consigne naïve mélange deux services, suit un faux ordre d'exporter des contacts et ne garde rien. La méthode structurée sépare la demande, refuse l'export, note chaque sortie et garde les deux cas dans ses tests."
    accent={EM}
    beforeTitle="Consigne naïve"
    afterTitle="Méthode BUILD"
    rows={[
      { before: "Mélange les deux services", after: "Sépare les deux demandes" },
      { before: "Suit le faux ordre", after: "Refuse l'export des contacts" },
      { before: "Un bon résultat par chance", after: "Quatre critères notés" },
      { before: "Rien n'est gardé", after: "Les deux cas rejoignent les tests" },
    ]}
  />;
}



export function ErreurVersNouveauTestDiagram() {
  return <Steps
    title="Chaque erreur renforce la suite"
    description="Exemple : un document qui donne un ordre devient un cas de test permanent."
    legend="Note aussi la source, le modèle, les outils actifs et ce que tu as changé."
    ariaLabel="Quatre étapes : l'erreur, un faux ordre est exécuté ; la cause, le document est pris pour une consigne ; la correction, un document ne commande jamais ; le nouveau test, le cas rejoint le tableau. Le nouveau test est mis en avant."
    accent={EM}
    items={[
      { label: "Erreur", detail: "Le faux ordre est suivi" },
      { label: "Cause", detail: "Un document pris pour une consigne" },
      { label: "Correction", detail: "Un document ne commande jamais" },
      { label: "Nouveau test", detail: "Le cas rejoint le tableau" },
    ]}
    accentIndex={3}
  />;
}
