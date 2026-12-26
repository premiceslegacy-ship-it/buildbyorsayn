/**
 * Thèmes des blocs et des Fondations.
 * Un thème est un mot général : une vidéo y trouve sa place même quand elle ne reprend pas le titre d'un chapitre.
 * Le titre précis d'avant reste en sous-titre, pour que la personne sache ce que le bloc couvre.
 */
export const BLOC_THEMES: Record<string, { theme: string; sousTitre: string }> = {
  "1": { theme: "Trouver", sousTitre: "Un métier et un travail qui coince" },
  "5": { theme: "Vendre", sousTitre: "Une offre simple, de vraies conversations" },
  "3": { theme: "Cadrer", sousTitre: "Une page qui dit quoi construire" },
  "2": { theme: "S'équiper", sousTitre: "Peu d'outils, chacun son rôle" },
  "6": { theme: "Construire", sousTitre: "La méthode, puis ta fiche métier" },
  "4": { theme: "Distiller", sousTitre: "Ta façon de faire, écrite" },
  "7": { theme: "Faire tourner", sousTitre: "Une boîte où l'IA porte le gros du travail" },
};

export const FONDATIONS_THEMES = {
  "fondations-1": { theme: "Le socle", sousTitre: "La tête, la méthode, les gens" },
  "fondations-2": { theme: "Le projet", sousTitre: "De l'idée à l'URL" },
  protocole: { theme: "Le Protocole zéro", sousTitre: "Apprends, fais, garde" },
} as const;

/** Section à part, hors des sept blocs : le mental avant la technique, utile à tous les niveaux. */
export const HORS_SERIE_THEME = {
  titre: "Les fondations",
  sousTitre: "Le mental avant la technique",
  description: "21 principes à poser avant les outils. Tu y reviens quand tu veux, quel que soit ton niveau.",
  video: "Se lancer avec l'IA : les 21 principes mentaux à poser avant la technique",
  meta: "21 principes, 1 vidéo",
} as const;
