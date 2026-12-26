import { BigNumber, Chat, FileCard, Ladder, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function VoirLeTravailReelDiagram() {
  return <Workflow
    title="Le dernier cas, montré en vrai"
    description="La personne refait son dernier cas devant toi, écran après écran, avec ses détours."
    legend="Les copies et les attentes n'apparaissent jamais dans le récit idéal."
    ariaLabel="Un cas réel en cinq gestes. La personne ouvre le mail dans Gmail, cherche le devis à partir de la demande, le copie deux fois, attend une réponse à une question, étape mise en avant, puis termine le dossier une fois la réponse reçue."
    accent={EM}
    actors={[]}
    accentIndex={3}
    steps={[
      { actor: 0, label: "Ouvre le mail", tool: "Gmail" },
      { actor: 0, label: "Cherche", transfer: "le devis" },
      { actor: 0, label: "Copie", transfer: "deux fois" },
      { actor: 0, label: "Attend", transfer: "une réponse" },
      { actor: 0, label: "Termine", transfer: "le dossier" },
    ]}
  />;
}



export function MesureAvantApresDiagram() {
  return <BigNumber
    title="Mesure le même résultat"
    description="Exemple : le même devis chronométré avant et après, jusqu'à la version acceptée."
    legend="Compte préparation, contrôle, correction et reprise, pas seulement le brouillon."
    ariaLabel="Exemple de mesure de départ. Avant, cinquante minutes : le devis est écrit à la main et relu une fois. Après, quarante-cinq minutes : le brouillon sort en deux minutes, puis demande quarante-trois minutes de contrôle. Le travail s'est déplacé vers la vérification."
    accent={EM}
    before={{ value: "50 min", label: "Écrit à la main, relu une fois" }}
    after={{ value: "45 min", label: "Brouillon en 2 min, puis 43 min de contrôle" }}
    sentence="Le brouillon va vite ; le travail s'est surtout déplacé vers la vérification."
  />;
}

export function EchelleDesReponsesDiagram() {
  return <Ladder
    title="La réponse la plus simple"
    description="Cinq options vont de la règle claire à l'agent qui s'adapte."
    legend="Monte d'une marche seulement si la précédente ne suffit pas."
    ariaLabel="Cinq réponses, de la plus simple à la plus complexe : écrire une règle, activer une option de l'outil, relier deux outils avec un script, demander un brouillon à une IA et le valider, puis adapter le travail avec un agent. La règle est mise en avant."
    accent={EM}
    accentIndex={0}
    lowLabel="Plus simple"
    highLabel="Plus complexe"
    rungs={[
      { label: "Règle", detail: "Écrire une consigne claire" },
      { label: "Option", detail: "Activer l'outil actuel" },
      { label: "Script", detail: "Relier deux outils" },
      { label: "Brouillon", detail: "L'IA prépare, tu valides" },
      { label: "Agent", detail: "Les étapes changent" },
    ]}
  />;
}



export const b7_s2_VISUALS = [
  { name: "VoirLeTravailReel", kind: "schema", chapter: "b7-s2", component: VoirLeTravailReelDiagram },
  { name: "MesureAvantApres", kind: "schema", chapter: "b7-s2", component: MesureAvantApresDiagram },
  { name: "EchelleDesReponses", kind: "schema", chapter: "b7-s2", component: EchelleDesReponsesDiagram },
] as const satisfies readonly HandcraftedVisual[];
