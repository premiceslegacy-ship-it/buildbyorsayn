import { Ladder, Steps, WebPage, Workflow } from "../kit";

const EM = "#22d96e";

export function CarteDuMessageDiagram() {
  return <Steps
    title="Ta carte en cinq cases"
    description="Exemple : un plaquiste. Chaque case répond à la question que le lecteur se pose à ce moment-là."
    legend="Si une case reste vide, un adjectif viendra la remplir : complète-la avant d'écrire."
    ariaLabel="La carte du message d'un plaquiste suit cinq cases : le moment, il pose une cloison quand un client appelle ; le problème, les photos arrivent sans nom de chantier ; le changement, une demande complète d'un coup ; le comment, un formulaire avec photos ; le geste, préparer ma demande. Le moment est mis en avant."
    accent={EM}
    accentIndex={0}
    items={[
      { label: "Moment", detail: "Il pose une cloison, le client appelle" },
      { label: "Problème", detail: "Photos sans nom de chantier" },
      { label: "Changement", detail: "Une demande complète d'un coup" },
      { label: "Comment", detail: "Un formulaire avec photos" },
      { label: "Geste", detail: "« Préparer ma demande »" },
    ]}
  />;
}






