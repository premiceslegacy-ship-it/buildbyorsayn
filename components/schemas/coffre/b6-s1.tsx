import { Compare, FileCard, Fork, Ladder, WebPage } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function IdeeFloueScenePreciseDiagram() {
  return <Compare
    title="De l'idée floue à la scène"
    description="Exemple d'un cabinet qui reçoit ses dossiers par e-mail : la même demande, racontée comme un usage."
    legend="Un projet devient constructible quand son usage se raconte sans technologie."
    ariaLabel="Une comparaison oppose une idée floue, un agent qui gère les dossiers pour mes clients afin de gagner du temps, à une scène précise : mardi matin avant la réunion, la gestionnaire ouvre le dossier du jour et trouve une synthèse prête avec les pièces manquantes."
    accent={EM}
    beforeTitle="Idée floue"
    afterTitle="Scène précise"
    rows={[
      { before: "Un agent qui gère les dossiers", after: "Mardi matin, avant la réunion" },
      { before: "Pour tous mes clients", after: "La gestionnaire ouvre le dossier du jour" },
      { before: "Pour gagner du temps", after: "La synthèse est prête, pièces manquantes listées" },
    ]}
  />;
}

export function ChoisirLeModeProduitDiagram() {
  return <Fork
    title="Trois modes de produit"
    description="Le modèle dépend de qui utilise l'outil et de la façon dont le client achète."
    legend="Si tu débutes, commence par le service le plus simple à vendre."
    ariaLabel="Trois modes : un outil interne pour une équipe ; une application partagée entre plusieurs organisations ; un service que tu fais tourner toi-même, dont le client voit le résultat."
    accent={EM}
    situation="Qui utilise l'outil ?"
    outcomes={[
      { label: "Interne", condition: "Une seule équipe", recommended: true },
      { label: "Partagé", condition: "Plusieurs organisations" },
      { label: "Service", condition: "Tu le fais tourner pour tes clients" },
    ]}
  />;
}

export function OracleProjectAnnoteDiagram() {
  return <FileCard
    title="Le dossier garde les décisions"
    description="Exemple de dossier projet pour un cabinet : ce qui est décidé, ce qui reste dehors et ce qui attend une réponse."
    legend="Une autre personne doit pouvoir expliquer ce qui sera construit en le lisant."
    ariaLabel="Un fichier ORSAYN-PROJECT.md annoté montre la scène, le résultat, le mode outil interne, des données sensibles, ce qui reste hors du produit, une décision confirmée et une question à confirmer vendredi avec la responsable métier."
    accent={EM}
    filename="ORSAYN-PROJECT.md"
    lines={[
      { text: "# Préparer les dossiers du cabinet", tone: "heading" },
      { text: "Scène : mardi matin, avant le rendez-vous" },
      { text: "Résultat : synthèse et pièces manquantes" },
      { text: "Mode : outil interne, une seule équipe" },
      { text: "Données : documents clients sensibles" },
      { text: "Hors produit : aucun envoi au client" },
      { text: "## Décisions", tone: "heading" },
      { text: "La gestionnaire confirme le dossier complet" },
      { text: "## À confirmer", tone: "heading" },
      { text: "Qui peut lire les dossiers ? Vendredi", tone: "muted" },
    ]}
    annotations={[
      { line: 2, label: "La scène" },
      { line: 4, label: "Le mode du produit" },
      { line: 5, label: "Le risque à protéger" },
      { line: 6, label: "Ce qui reste dehors" },
      { line: 8, label: "Une décision prise" },
      { line: 10, label: "Une inconnue datée" },
    ]}
  />;
}





export const b6_s1_VISUALS = [
  { name: "IdeeFloueScenePrecise", kind: "schema", chapter: "b6-s1", component: IdeeFloueScenePreciseDiagram },
  { name: "ChoisirLeModeProduit", kind: "schema", chapter: "b6-s1", component: ChoisirLeModeProduitDiagram },
  { name: "OracleProjectAnnote", kind: "maquette", chapter: "b6-s1", component: OracleProjectAnnoteDiagram },
] as const satisfies readonly HandcraftedVisual[];
