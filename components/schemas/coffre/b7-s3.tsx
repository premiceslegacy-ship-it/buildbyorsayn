import { Chat, FileCard, Ladder, Rings, Workflow } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";





export function ContratTravailleurAnnoteDiagram() {
  return <FileCard
    title="Le contrat d'un travailleur"
    description="Exemple : le contrat de l'agent qui rédige le brouillon d'une proposition commerciale."
    legend="Le skill garde la méthode ; le contrat garde la mission du jour."
    ariaLabel="Le contrat d'un agent rédacteur. Il nomme l'objectif, l'entrée, les sources, les outils permis, les interdits comme envoyer ou fixer un prix final, la sortie, le contrôle commun avec le devis et la condition d'arrêt quand une pièce manque."
    accent={EM}
    filename="contrat-redacteur.md"
    lines={[
      { text: "# Rédiger le brouillon de proposition", tone: "heading" },
      { text: "Objectif : un brouillon prêt à relire" },
      { text: "Entrée : pièces vérifiées du dossier" },
      { text: "Sources : skill commercial, grille de prix" },
      { text: "Outils permis : lecture du dossier" },
      { text: "Interdits : envoyer, fixer un prix final" },
      { text: "Sortie : un brouillon en Markdown" },
      { text: "Contrôle : même offre que le devis" },
      { text: "Arrêt : pièce manquante, il te prévient" },
    ]}
    annotations={[
      { line: 3, label: "Ce qu'il reçoit" },
      { line: 6, label: "Ce qu'il ne fait jamais" },
      { line: 7, label: "Ce qu'il rend" },
      { line: 8, label: "Le contrôle commun aux lots" },
      { line: 9, label: "Où il s'arrête" },
    ]}
  />;
}

export function HumainDeterministeAgentiqueDiagram() {
  return <Workflow
    title="Répéter, adapter, trancher"
    description="Exemple : une proposition passe par une règle fixe, puis un agent, puis une personne."
    legend="Automatise la répétition, encadre l'adaptation, garde les engagements humains."
    ariaLabel="Une proposition commerciale en trois mains. Une règle fixe vérifie les pièces. Un agent rédige le brouillon à partir des pièces. Une personne valide le prix et les clauses du brouillon, étape mise en avant."
    accent={EM}
    actors={["Règle fixe", "Agent", "Humain"]}
    accentIndex={2}
    steps={[
      { actor: 0, label: "Vérifie les pièces" },
      { actor: 1, label: "Rédige le brouillon", transfer: "les pièces" },
      { actor: 2, label: "Valide prix et clauses", transfer: "le brouillon", humanValidation: true },
    ]}
  />;
}



export const b7_s3_VISUALS = [
  { name: "ContratTravailleurAnnote", kind: "maquette", chapter: "b7-s3", component: ContratTravailleurAnnoteDiagram },
  { name: "HumainDeterministeAgentique", kind: "schema", chapter: "b7-s3", component: HumainDeterministeAgentiqueDiagram },
] as const satisfies readonly HandcraftedVisual[];
