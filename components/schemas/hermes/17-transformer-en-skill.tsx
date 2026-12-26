import { FileCard, Steps } from "../kit";

const EM = "#22d96e";

export function SkillCommeDossierOuvertDiagram() {
  return <FileCard
    title="Un skill est un dossier ouvert"
    description="Un skill est une fiche de méthode que ton agent relit : un fichier, et des dossiers autour."
    legend="Tu peux ouvrir chaque fichier et le relire, comme une fiche recette."
    ariaLabel="Le dossier d'un skill contient SKILL.md pour la méthode et le déclencheur, references pour les sources utiles, tests pour les cas qui protègent la suite, et scripts pour les opérations répétables."
    accent={EM}
    filename="classer-une-demande/"
    tool="GitHub"
    lines={[
      { text: "SKILL.md          la méthode" },
      { text: "references/       les sources utiles" },
      { text: "tests/            les cas qui cassent", tone: "heading" },
      { text: "scripts/          seulement si besoin" },
    ]}
    annotations={[
      { line: 1, label: "Déclencheur et choix" },
      { line: 2, label: "Lu seulement si utile" },
      { line: 3, label: "Une erreur devient un test" },
      { line: 4, label: "Opérations répétables" },
    ]}
  />;
}



export function DossierSkillReelMockup() {
  return <FileCard
    title="Le vrai contenu d'un skill"
    description="Exemple : un SKILL.md qui dit quand agir, quand s'arrêter et quoi ne jamais faire."
    legend="Les lignes surlignées portent le jugement de l'équipe, pas seulement des étapes."
    ariaLabel="Un fichier SKILL.md pour classer une demande de support avec le déclencheur, la méthode, la règle d'arrêt, l'interdit de rembourser, la personne qui valide et le dossier de tests."
    accent={EM}
    filename="SKILL.md"
    tool="Obsidian"
    lines={[
      { text: "# Classer une demande de support", tone: "heading" },
      { text: "Quand : un message client arrive" },
      { text: "Méthode : lire, chercher, préparer" },
      { text: "S'arrêter : produit inconnu" },
      { text: "Interdit : promettre un remboursement" },
      { text: "Valide : la responsable support" },
      { text: "Tests : tests/ (cinq cas)" },
    ]}
    annotations={[
      { line: 2, label: "L'agent trouve le skill" },
      { line: 4, label: "Quand demander de l'aide" },
      { line: 5, label: "Ce qu'il ne fait jamais" },
      { line: 7, label: "Le test protège la suite" },
    ]}
  />;
}


