import { Cycle, FileCard, Funnel, Steps } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function BilanDuSystemeAnnoteDiagram() {
  return <FileCard
    title="Un bilan, une correction"
    description="Exemple : la revue du mois d'un cabinet dentaire, qui classe les faits avant d'agir."
    legend="Ne corrige pas tout : choisis ce qui aide vraiment le prochain passage."
    ariaLabel="Le bilan du mois sur les rappels de rendez-vous. Un rappel parti deux fois est une erreur à reproduire. Les relances à la main prennent trop de temps. Le rappel la veille au soir a mieux marché, à retester. Un patient absent lundi est du bruit. Une seule correction est choisie, avec sa preuve attendue."
    accent={EM}
    filename="bilan-du-mois.md"
    lines={[
      { text: "# Bilan : rappels de rendez-vous", tone: "heading" },
      { text: "Bloqué : un rappel parti deux fois" },
      { text: "Trop long : relances faites à la main" },
      { text: "Mieux que prévu : rappel la veille au soir" },
      { text: "Décision : garder le rappel par SMS" },
      { text: "Bruit : un patient absent lundi", tone: "muted" },
      { text: "" },
      { text: "Correction choisie : le rappel en double", tone: "heading" },
      { text: "Preuve : un seul rappel au prochain passage" },
    ]}
    annotations={[
      { line: 2, label: "Une erreur à reproduire" },
      { line: 4, label: "Une réussite à retester" },
      { line: 6, label: "Du bruit, on le laisse" },
      { line: 8, label: "Une seule correction à la fois" },
      { line: 9, label: "La preuve attendue" },
    ]}
  />;
}

export function ErreurVersTestDiagram() {
  return <Steps
    title="Une erreur rejouée jusqu'au test"
    description="Une erreur devient un apprentissage seulement quand tu la reproduis, puis la rejoues."
    legend="Écrire « attention » ne corrige rien : rejoue le cas."
    ariaLabel="Cinq étapes pour une erreur. Noter l'écart, la version, l'attendu et l'obtenu. Reproduire le plus petit cas possible. Corriger seulement la première différence. Rejouer le même cas après correction, étape mise en avant. Tester pour que l'erreur ne revienne pas."
    accent={EM}
    accentIndex={3}
    items={[
      { label: "Noter l'écart", detail: "Version, attendu, obtenu" },
      { label: "Reproduire", detail: "Le plus petit cas possible" },
      { label: "Corriger", detail: "Seulement la première différence" },
      { label: "Rejouer", detail: "Le même cas, après correction" },
      { label: "Tester", detail: "Pour que ça ne revienne pas", tools: ["GitHub"] },
    ]}
  />;
}







export const b7_s4_VISUALS = [
  { name: "BilanDuSystemeAnnote", kind: "maquette", chapter: "b7-s4", component: BilanDuSystemeAnnoteDiagram },
  { name: "ErreurVersTest", kind: "schema", chapter: "b7-s4", component: ErreurVersTestDiagram },
] as const satisfies readonly HandcraftedVisual[];
