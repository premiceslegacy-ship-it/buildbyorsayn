import { Compare, FileCard, Workflow } from "../kit";

const EM = "#22d96e";



export function DevisEnQuatreLotsDiagram() {
  return <Workflow
    title="Un devis en quatre lots"
    description="Chaque lot rend un objet que tu peux ouvrir : liste des pièces, fiche besoin, brouillon."
    legend="Tu découpes par résultat, pas par personnage."
    ariaLabel="Ton agent vérifie les pièces reçues sur WhatsApp, relève les besoins à partir de la liste des pièces, prépare un brouillon dans Gmail à partir de la fiche besoin, puis tu valides le devis."
    accent={EM}
    actors={["Ton agent", "Toi"]}
    steps={[
      { actor: 0, label: "Pièces vérifiées", tool: "WhatsApp" },
      { actor: 0, label: "Besoins relevés", tool: "Hermes Agent", transfer: "liste des pièces" },
      { actor: 0, label: "Brouillon prêt", tool: "Gmail", transfer: "fiche besoin" },
      { actor: 1, label: "Devis validé", humanValidation: true, transfer: "brouillon" },
    ]}
    accentIndex={3}
  />;
}


