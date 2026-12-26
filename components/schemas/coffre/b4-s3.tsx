import { Cycle, FileCard, Ladder, Steps, ToolMap } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function SecondCerveauTroisEtagesDiagram() {
  return <Ladder
    title="Trois étages, trois endroits"
    description="Méthodes, notes et données du jour ne changent pas au même rythme, donc ne vivent pas au même endroit."
    legend="Plus une information change vite, plus elle doit rester dans le logiciel qui fait foi."
    ariaLabel="Une échelle de trois marches, de ce qui change rarement à ce qui change chaque jour. Les méthodes vivent dans un skill. Les notes de ce que tu as appris vivent dans le second cerveau. Les données du jour, comme le statut d'une facture, vivent dans le système métier, mis en avant."
    accent={EM}
    lowLabel="Change rarement"
    highLabel="Change chaque jour"
    accentIndex={2}
    rungs={[
      { label: "Méthodes", detail: "Ta manière de travailler, en skill" },
      { label: "Notes", detail: "Ce que tu as appris" },
      { label: "Données du jour", detail: "Le statut d'une facture" },
    ]}
  />;
}



export function TerrainPuisNotesDiagram() {
  return <Steps
    title="Le terrain d'abord"
    description="La méthode s'écrit après un vrai travail vendu, livré et observé, jamais avant."
    legend="Cent règles écrites avant le premier projet cassent au premier vrai client."
    ariaLabel="Quatre étapes dans l'ordre : vendre un vrai travail, le livrer jusqu'au bout, observer ce qui revient, puis écrire la méthode qui mérite de rester. Observer est mis en avant."
    accent={EM}
    accentIndex={2}
    items={[
      { label: "Vendre", detail: "Un vrai travail, un vrai client" },
      { label: "Livrer", detail: "Le projet jusqu'au bout" },
      { label: "Observer", detail: "Ce qui revient d'un projet à l'autre" },
      { label: "Écrire", detail: "Ce qui mérite de rester" },
    ]}
  />;
}

export function BoucleSkillVivantDiagram() {
  return <Cycle
    title="Un skill qui apprend"
    description="Une erreur vue sur un projet devient une correction testée, puis une nouvelle version."
    legend="Une seule erreur reste dans le dossier du projet tant qu'elle ne revient pas."
    ariaLabel="Une boucle de cinq étapes : utiliser le skill sur un vrai projet, noter l'erreur dans le dossier du projet, la reproduire pour voir si elle revient, corriger et ajouter un test, puis versionner sur GitHub avec la source, la date et la raison. Le projet suivant reprend la boucle."
    accent={EM}
    entryIndex={0}
    centerLabel="Le projet suivant reteste le skill"
    steps={[
      { label: "Utiliser", detail: "Sur un vrai projet" },
      { label: "Noter", detail: "L'erreur, dans le projet" },
      { label: "Reproduire", detail: "Revient-elle vraiment ?" },
      { label: "Corriger", detail: "Puis ajouter un test" },
      { label: "Versionner", detail: "Source, date, raison", tool: "GitHub" },
    ]}
  />;
}



export const b4_s3_VISUALS = [
  { name: "SecondCerveauTroisEtages", kind: "schema", chapter: "b4-s3", component: SecondCerveauTroisEtagesDiagram },
  { name: "TerrainPuisNotes", kind: "schema", chapter: "b4-s3", component: TerrainPuisNotesDiagram },
  { name: "BoucleSkillVivant", kind: "schema", chapter: "b4-s3", component: BoucleSkillVivantDiagram },
] as const satisfies readonly HandcraftedVisual[];
