import { Chat, Compare, FileCard, Ladder, Steps } from "../kit";
import type { HandcraftedVisual } from "./types";

const EM = "#22d96e";

export function InstallerOracleQuatreGestesDiagram() {
  return <Steps
    title="Quatre gestes, dans cet ordre"
    description="Le dossier du skill est rangé au bon endroit, vérifié dans la liste, puis chargé par une conversation neuve."
    legend="Chaque geste laisse un résultat que tu peux voir avant le suivant."
    ariaLabel="Quatre gestes pour installer le skill. Télécharger le dossier depuis le bouton du chapitre. Le ranger dans l'emplacement de skills de ton outil, par exemple Claude Code ou Codex. Vérifier qu'il apparaît dans la liste, étape mise en avant. Puis ouvrir une nouvelle conversation."
    accent={EM}
    accentIndex={2}
    items={[
      { label: "Télécharger", detail: "Le dossier, depuis le chapitre" },
      { label: "Ranger", detail: "Dans les skills de ton outil", tools: ["Claude Code", "Codex"] },
      { label: "Vérifier", detail: "Le nom apparaît dans la liste" },
      { label: "Relancer", detail: "Une nouvelle conversation" },
    ]}
  />;
}







export function ReadbackOracleProjectDiagram() {
  return <FileCard
    title="Relis avant le code"
    description="La fiche reprend tes décisions, pas les ajouts de l'IA."
    legend="Barre l'inventé avant de laisser l'agent continuer."
    ariaLabel="Le fichier ORSAYN-PROJECT.md confirme un outil pour toi seul. L'IA a ajouté une application partagée et un espace client sans demande ; ces deux lignes sont à retirer avant le code. L'ajout d'une application partagée est mis en évidence."
    accent={EM}
    filename="ORSAYN-PROJECT.md"
    lines={[
      { text: "# Décision de départ", tone: "heading" },
      { text: "Confirmé : outil pour une personne" },
      { text: "Inventé : application partagée" },
      { text: "Inventé : espace client" },
      { text: "Suite : retirer ces deux lignes" },
    ]}
    annotations={[{ line: 3, label: "Ajout non demandé" }]}
  />;
}

export const b6_s4_VISUALS = [
  { name: "InstallerOracleQuatreGestes", kind: "schema", chapter: "b6-s4", component: InstallerOracleQuatreGestesDiagram },
  { name: "ReadbackOracleProject", kind: "maquette", chapter: "b6-s4", component: ReadbackOracleProjectDiagram },
] as const satisfies readonly HandcraftedVisual[];
