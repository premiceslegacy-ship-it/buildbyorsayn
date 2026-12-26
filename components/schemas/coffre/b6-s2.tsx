import { Chat, FileCard, Steps, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function OrchestrationSixTempsDiagram() {
  return <Workflow
    title="Un parcours complet"
    description="Une personne choisit un créneau, l'outil le réserve et confirme le rendez-vous."
    legend="Écran, données et e-mail se construisent ensemble."
    ariaLabel="Quatre étapes du même lot : une personne choisit un créneau libre, l'outil le réserve, une confirmation part par e-mail, puis la personne la reçoit. La réservation est mise en avant."
    accent={EM}
    accentIndex={1}
    actors={["Personne", "Outil"]}
    steps={[
      { actor: 0, label: "Choisir", transfer: "un créneau libre" },
      { actor: 1, label: "Réserver", transfer: "la place" },
      { actor: 1, label: "Confirmer", transfer: "par e-mail" },
      { actor: 0, label: "Recevoir", transfer: "la confirmation", humanValidation: true },
    ]}
  />;
}



export function ContratDeLotAnnoteDiagram() {
  return <FileCard
    title="Un lot autonome"
    description="Exemple de bon de travail pour réserver un créneau."
    legend="Le test couvre le chargement, le vide, l'échec et la réussite."
    ariaLabel="Un fichier de travail en cinq points : résultat, sources à lire, limites, vérification des quatre états et passation. Exemple de réservation ; la limite du lot est mise en avant."
    accent={EM}
    filename="reservation.md"
    lines={[
      { text: "# Réserver un créneau", tone: "heading" },
      { text: "Résultat : un créneau confirmé" },
      { text: "À lire : scène + fiche projet" },
      { text: "Limite : sans rappel" },
      { text: "Test : chargement, vide, échec, réussite" },
      { text: "Passation : fichiers, tests, questions" },
    ]}
    annotations={[{ line: 4, label: "Limite du lot" }]}
  />;
}





export const b6_s2_VISUALS = [
  { name: "OrchestrationSixTemps", kind: "schema", chapter: "b6-s2", component: OrchestrationSixTempsDiagram },
  { name: "ContratDeLotAnnote", kind: "maquette", chapter: "b6-s2", component: ContratDeLotAnnoteDiagram },
] as const satisfies readonly HandcraftedVisual[];
