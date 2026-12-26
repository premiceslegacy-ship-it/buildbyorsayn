import { Compare, FileCard, Fork, WebPage } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";



export function EntretienDernierCasDiagram() {
  return <Compare
    title="Demande le dernier cas"
    description="Une demande d'avis t'apporte un compliment, une question sur le dernier cas t'ouvre des faits."
    legend="Observe les mots employés, ce que la personne ouvre et où elle hésite."
    ariaLabel="À gauche, demander son avis : on obtient un compliment poli, sans documents ni étapes. À droite, demander le dernier cas : la personne ouvre un vrai dossier, montre ses étapes et ses hésitations."
    accent={EM}
    beforeTitle="« Ton avis ? »"
    afterTitle="« Montre-moi le dernier cas »"
    rows={[
      { before: "« C'est sympa »", after: "Un vrai dossier ouvert" },
      { before: "Aucun document", after: "Les étapes réelles" },
      { before: "Aucune décision vue", after: "Là où elle hésite" },
    ]}
  />;
}





export const b1_s4_VISUALS = [
  { name: "EntretienDernierCas", kind: "schema", chapter: "b1-s4", component: EntretienDernierCasDiagram },
] as const satisfies readonly HandcraftedVisual[];
