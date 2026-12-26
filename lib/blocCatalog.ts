import { BLOC_THEMES } from "@/lib/themes";

// Public navigation metadata only. Never import the private corpus here.
export type SectionLesson = {
  durationSeconds: number;
  deliverables: string[];
  transcript?: string;
  chapters?: { index: number; title: string; startSeconds: number }[];
};
export type LessonRecord = { sectionId: string; muxAssetId: string | null; playbackId: string | null; durationSeconds: number | null; deliverables: string[] };
export type BlocSection = { id: string; title: string; content: string; skillFiles?: { slug: string; title: string; description: string }[]; lesson?: SectionLesson };
export type DeliveredBloc = { id: string; titre: string; displayNumber: number; introduction?: string; sections: BlocSection[] };

const entries: [string, string, [string, string][]][] = [
  ["1", "Un métier et un travail qui coince", [["b1-s0", "Pourquoi certains avancent plus vite que toi"], ["b1-s1", "Regarde quelqu'un travailler avant de parler d'IA"], ["b1-s2", "Choisis un métier, pas « les entreprises »"], ["b1-s3", "Suis une demande jusqu'au bout"], ["b1-s4b", "Montre ton idée en vingt secondes"], ["b1-s4", "Envoie le premier message"]]],
  ["5", "Une offre simple, de vraies conversations", [["b5-s1", "Fais dire au client ce qu'il veut vraiment"], ["b5-s2", "Écris une offre qu'il peut raconter le soir"], ["b5-s3", "Regarde ce que les gens font, pas ce qu'ils disent"], ["b5-s4", "Ce qui peut attendre, ce qui bloque tout"]]],
  ["3", "Une page qui dit quoi construire", [["b3-s1", "La page à écrire avant d'ouvrir l'IA"], ["b3-s2", "Dis-le, range-le, habille-le"], ["b3-s3", "Choisis la technique la plus simple qui tient"]]],
  ["2", "Peu d'outils, chacun son rôle", [["b2-s1", "Fais le tri avant d'ajouter"], ["b2-s2", "Les outils de ton projet, et rien d'autre"], ["b2-s3", "Branche ton IA à un outil sans tout lui ouvrir"], ["b2-s4", "Garde ton travail, change de modèle"]]],
  ["6", "La méthode, puis ta fiche métier", [["b6-s1", "Raconte ton produit un mardi matin"], ["b6-s2", "Coupe en morceaux qui marchent tout seuls"], ["b6-s3", "Appelle le bon spécialiste au bon moment"], ["b6-s4", "Installe ORACLE et fais-lui cadrer un vrai projet"], ["b6-s5", "Fais une page qui dit vrai et qui donne envie"], ["b6-v1", "Motion design : expliquer en vingt secondes"], ["b6-v2", "Site web : une page qui fait son travail"], ["b6-v3", "Application, SaaS : une seule tâche, vraiment réglée"], ["b6-v4", "Vidéo : du texte jusqu'au montage"], ["b6-v5", "E-commerce : une fiche produit qui répond"], ["b6-v6", "Publicité : trouver l'angle avant l'image"], ["b6-v7", "Contenu : avoir quelque chose à dire toutes les semaines"], ["b6-v8", "Prospection : vingt messages qu'on a envie de lire"], ["b6-v9", "Marque : une idée qu'on reconnaît sans le logo"], ["b6-v10", "Automatisation : régler un passage, pas l'entreprise"]]],
  ["4", "Ta façon de faire, écrite", [["b4-s1", "Un skill, c'est ta façon de faire, écrite"], ["b4-s1b", "Démonte un métier comme avant l'IA"], ["b4-s2", "Fais passer le travail d'un skill à l'autre"], ["b4-s3", "Garde un cerveau qui se souvient du terrain"]]],
  ["7", "Une boîte où l'IA porte le gros du travail", [["b7-s1", "Écris-le pour que quelqu'un d'autre le fasse"], ["b7-s2", "Chronomètre avant d'automatiser"], ["b7-s3", "Répartis entre la règle, l'IA et toi"], ["b7-s4", "Ferme la boucle"], ["b7-s5", "Dessine ta boîte, même si tu es tout seul"], ["b7-s6", "Recopie la même boucle partout"], ["b7-s7", "Mets ta boîte autour de ses chiffres"], ["b7-s8", "Garde pour toi ce qui fait entrer l'argent"]]],
];

export const BLOC_SOURCE_ORDER = entries.map(([id]) => id);

export const BLOCS_DATA = entries.map(([id, title, sections], index) => ({
  id, titre: `Bloc ${index + 1} : ${BLOC_THEMES[id]?.theme ?? title}`, displayNumber: index + 1,
  sections: sections.map(([id, title]) => ({ id, title })),
}));

export function blocIdFromDisplayNumber(displayNumber: number): string | null {
  return BLOCS_DATA.find((bloc) => bloc.displayNumber === displayNumber)?.id ?? null;
}

export function displayNumberFromBlocId(blocId: string): number | null {
  return BLOCS_DATA.find((bloc) => bloc.id === blocId)?.displayNumber ?? null;
}
/** Emplacements nommés, hors des sept blocs : le protocole et la section Fondations (hors-série). */
export const NAMED_VIDEO_LOCATIONS = ["protocole", "hors-serie"] as const;
export type NamedVideoLocation = (typeof NAMED_VIDEO_LOCATIONS)[number];
export type VideoDisplayLocation = number | NamedVideoLocation;

export function isNamedVideoLocation(value: unknown): value is NamedVideoLocation {
  return typeof value === "string" && (NAMED_VIDEO_LOCATIONS as readonly string[]).includes(value);
}

export function blocIdFromDisplayLocation(location: VideoDisplayLocation): string | null {
  return isNamedVideoLocation(location) ? location : blocIdFromDisplayNumber(location);
}

export function displayLocationFromBlocId(blocId: string): VideoDisplayLocation | null {
  return isNamedVideoLocation(blocId) ? blocId : displayNumberFromBlocId(blocId);
}

/** Libellé court d'un emplacement, partagé par l'admin, l'agent, les nouveautés et la base de connaissances. */
export function videoLocationLabel(location: VideoDisplayLocation): string {
  if (location === "protocole") return "Protocole";
  if (location === "hors-serie") return "Hors-série";
  return `Bloc ${location}`;
}

/** Page où la vidéo d'un emplacement se regarde. */
export function videoLocationHref(blocId: string): string {
  if (blocId === "protocole") return "/protocole";
  if (blocId === "hors-serie") return "/hors-serie";
  return `/blocs/${encodeURIComponent(blocId)}`;
}
