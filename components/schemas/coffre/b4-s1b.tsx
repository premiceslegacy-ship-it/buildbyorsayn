import { FileCard, Fork, Ladder, Steps, WebPage } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function ResultatVersCompetencesDiagram() {
  return <Steps
    title="Du résultat jusqu'aux tâches"
    description="Exemple : un formulaire de devis, découpé du résultat accepté jusqu'au contrôle commun."
    legend="Pars toujours de la première carte : sans résultat clair, le reste n'a pas de but."
    ariaLabel="Cinq couches dans l'ordre. Le résultat : une demande complète sans donnée exposée. Les domaines : message, design, code et sécurité. Une compétence : organiser le formulaire mobile. Une tâche : ordonner les champs. Le contrôle : une demande valide arrive une fois."
    accent={EM}
    accentIndex={0}
    items={[
      { label: "Résultat", detail: "Une demande complète, sans fuite" },
      { label: "Domaines", detail: "Message, design, code, sécurité" },
      { label: "Compétence", detail: "Organiser le formulaire mobile" },
      { label: "Tâche", detail: "Ordonner les champs" },
      { label: "Contrôle", detail: "Une demande valide arrive une fois" },
    ]}
  />;
}







export function PratiqueSourcesRegleDiagram() {
  return <Ladder
    title="Une règle se gagne"
    description="Une idée devient règle en partant de tes projets, puis en résistant aux sources et aux cas contraires."
    legend="Ne saute pas de marche : une répétition propose une règle, un cas contraire la teste."
    ariaLabel="Une échelle de cinq marches, d'une impression à une règle testée : tes projets et ce que tu peux montrer, des sources sérieuses datées avec leurs désaccords, une répétition qui propose une règle, un cas contraire qui la met à l'épreuve, puis une règle écrite avec tes mots. Le cas contraire est mis en avant."
    accent={EM}
    lowLabel="Une impression"
    highLabel="Une règle testée"
    accentIndex={3}
    rungs={[
      { label: "Tes projets", detail: "Erreurs et résultats montrables" },
      { label: "Sources sérieuses", detail: "Datées, avec leurs désaccords" },
      { label: "Répétition", detail: "Propose une règle" },
      { label: "Cas contraire", detail: "Met la règle à l'épreuve" },
      { label: "Règle écrite", detail: "Avec tes propres mots" },
    ]}
  />;
}

export const b4_s1b_VISUALS = [
  { name: "ResultatVersCompetences", kind: "schema", chapter: "b4-s1b", component: ResultatVersCompetencesDiagram },
  { name: "PratiqueSourcesRegle", kind: "schema", chapter: "b4-s1b", component: PratiqueSourcesRegleDiagram },
] as const satisfies readonly HandcraftedVisual[];
