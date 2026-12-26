export type CurriculumSectionKey = "start" | "first-workflow" | "reliable" | "team";

export type ChapterMeta = {
  path: HermesChapterPath;
  group: "socle" | "entreprise";
  section: CurriculumSectionKey;
  order: number;
  displayTitle: string;
  summary: string;
  illustrationId: string;
};

export const CURRICULUM_SECTIONS: Array<{
  key: CurriculumSectionKey;
  title: string;
  intro: string;
}> = [
  {
    key: "start",
    title: "1. Donne-lui un premier travail",
    intro: "Tu l'installes, tu lui parles, tu choisis ce que tu ne veux plus faire lundi matin.",
  },
  {
    key: "first-workflow",
    title: "2. Installe-le dans ta journée",
    intro: "Il te connaît, il t'écrit sur ton téléphone, et il attend ton accord.",
  },
  {
    key: "reliable",
    title: "3. Prouve, garde et vends",
    intro: "Tu compares, tu ranges la recette et tu la proposes à quelqu'un.",
  },
  {
    key: "team",
    title: "4. Passe d'un agent à une équipe",
    intro: "Chacun son métier, ses droits et ses horaires.",
  },
];

export const CHAPTER_META: Record<string, ChapterMeta> = {
  "README.md": {
    path: "README.md",
    displayTitle: "Installe-le et confie-lui un petit travail",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "start",
    order: 1,
    summary: "Un agent qui répond, et trois faux dossiers bien traités",
  },
  "01-diagnostic-et-offre.md": {
    path: "01-diagnostic-et-offre.md",
    displayTitle: "Choisis le travail qu'il va t'enlever",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "start",
    order: 2,
    summary: "Une tâche précise, avec le moment exact où elle te coûte",
  },
  "02-decomposition-et-agents.md": {
    path: "02-decomposition-et-agents.md",
    displayTitle: "Coupe le travail en étapes qu'on peut ouvrir",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "first-workflow",
    order: 1,
    summary: "Trois à cinq étapes, et un fichier à la sortie de chacune",
  },
  "03-connaissance-memoire-contexte.md": {
    path: "03-connaissance-memoire-contexte.md",
    displayTitle: "Présente-toi, une bonne fois pour toutes",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "first-workflow",
    order: 2,
    summary: "Quatre fichiers qui lui disent qui il est, qui tu es et où il travaille",
  },
  "04-evenements-inbox-execution.md": {
    path: "04-evenements-inbox-execution.md",
    displayTitle: "Parle-lui depuis ton téléphone",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "first-workflow",
    order: 3,
    summary: "Un message envoyé depuis Telegram qui devient une fiche à valider",
  },
  "05-autorite-outils-couts.md": {
    path: "05-autorite-outils-couts.md",
    displayTitle: "Donne-lui les clés qu'il faut, pas le trousseau",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "first-workflow",
    order: 4,
    summary: "Ses droits, son budget et une action interdite qui échoue vraiment",
  },
  "08-pilote-comprehensible.md": {
    path: "08-pilote-comprehensible.md",
    displayTitle: "Prépare l'essai comme si tu partais en vacances",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "first-workflow",
    order: 5,
    summary: "Une page que quelqu'un d'autre comprend, avec le bouton d'arrêt",
  },
  "08-dossier-final-et-passation.md": {
    path: "08-dossier-final-et-passation.md",
    displayTitle: "Range tout pour que ça reparte sans toi",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "first-workflow",
    order: 6,
    summary: "Quatre dossiers et un mot de passage que n'importe qui peut reprendre",
  },
  "06-preuve-iteration-skills.md": {
    path: "06-preuve-iteration-skills.md",
    displayTitle: "Prouve que ta méthode vaut mieux qu'une phrase",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "reliable",
    order: 1,
    summary: "Cinq cas notés, et la décision de garder ou de jeter",
  },
  "07-methode-offre-transmission.md": {
    path: "07-methode-offre-transmission.md",
    displayTitle: "Rends son dossier au client, garde ta recette",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "reliable",
    order: 2,
    summary: "Une méthode réutilisable, sans aucune trace du client",
  },
  "09-message-decision-preuve.md": {
    path: "09-message-decision-preuve.md",
    displayTitle: "Vends le lundi matin, pas l'agent",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "reliable",
    order: 3,
    summary: "Une phrase d'offre qu'un gérant peut répéter à son associé",
  },
  "10-qualification-experimentation-premiere-valeur.md": {
    path: "10-qualification-experimentation-premiere-valeur.md",
    displayTitle: "Peu de questions, un premier résultat très vite",
    illustrationId: "hermes-agent-unified",
    group: "socle",
    section: "reliable",
    order: 4,
    summary: "Cinq questions utiles et un essai livré en quelques jours",
  },
  "entreprise-01-cerveau-federe.md": {
    path: "entreprise-01-cerveau-federe.md",
    displayTitle: "Une équipe où chacun connaît son coin",
    illustrationId: "hermes-agent-unified",
    group: "entreprise",
    section: "team",
    order: 1,
    summary: "Tes métiers, avec ce que chacun sait et ne voit pas",
  },
  "entreprise-02-cartographie-poles.md": {
    path: "entreprise-02-cartographie-poles.md",
    displayTitle: "Soigne le moment où le dossier change de main",
    illustrationId: "hermes-agent-unified",
    group: "entreprise",
    section: "team",
    order: 2,
    summary: "Un passage entre deux métiers, avec un vrai « c'est bon, je prends »",
  },
  "entreprise-formats.md": {
    path: "entreprise-formats.md",
    displayTitle: "Une information, une seule maison",
    illustrationId: "hermes-agent-unified",
    group: "entreprise",
    section: "team",
    order: 3,
    summary: "La liste de tes informations importantes et l'endroit où chacune est vraie",
  },
  "entreprise-04-competences-skills-sop.md": {
    path: "entreprise-04-competences-skills-sop.md",
    displayTitle: "Fais sortir ce que l'équipe a dans la tête",
    illustrationId: "hermes-agent-unified",
    group: "entreprise",
    section: "team",
    order: 4,
    summary: "Un skill d'équipe, tiré d'une vraie conversation avec celle qui sait",
  },
  "entreprise-05-outils-api-cli-mcp.md": {
    path: "entreprise-05-outils-api-cli-mcp.md",
    displayTitle: "Branche les outils de l'équipe, un geste à la fois",
    illustrationId: "hermes-agent-unified",
    group: "entreprise",
    section: "team",
    order: 5,
    summary: "Une liste de gestes autorisés et un interdit vérifié",
  },
  "entreprise-06-workflows-interpoles.md": {
    path: "entreprise-06-workflows-interpoles.md",
    displayTitle: "Accompagne un client de la première pub au merci",
    illustrationId: "hermes-agent-unified",
    group: "entreprise",
    section: "team",
    order: 6,
    summary: "Le trajet complet d'un client, et le prochain morceau à améliorer",
  },
  "entreprise-07-adoption-preuves-promotion.md": {
    path: "entreprise-07-adoption-preuves-promotion.md",
    displayTitle: "Donne-lui un droit de plus quand il l'a mérité",
    illustrationId: "hermes-agent-unified",
    group: "entreprise",
    section: "team",
    order: 7,
    summary: "Les marches de ton agent, et ce qui le fait monter ou redescendre",
  },
  "entreprise-09-gouvernance-capacites-et-reprise.md": {
    path: "entreprise-09-gouvernance-capacites-et-reprise.md",
    displayTitle: "Laisse-le travailler pendant que tu dors",
    illustrationId: "hermes-agent-unified",
    group: "entreprise",
    section: "team",
    order: 8,
    summary: "Une tâche planifiée qui livre, se tait quand il faut et s'arrête quand ça casse",
  },
};

export const CHAPTER_REDIRECTS = {
  "00-parcours": "readme",
  "08-fiches-atelier": "08-pilote-comprehensible",
  "entreprise-08-templates-et-exercices": "08-dossier-final-et-passation",
} as const;

const CURRICULUM_SECTION_ORDER = new Map(
  CURRICULUM_SECTIONS.map((section, index) => [section.key, index]),
);

/** Keep the reader pager and the visible curriculum on the same path. */
export function orderCurriculumFiles<T extends { path: string }>(files: readonly T[]): T[] {
  return [...files].sort((left, right) => {
    const leftMeta = CHAPTER_META[left.path];
    const rightMeta = CHAPTER_META[right.path];
    const leftSection = leftMeta ? (CURRICULUM_SECTION_ORDER.get(leftMeta.section) ?? Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER;
    const rightSection = rightMeta ? (CURRICULUM_SECTION_ORDER.get(rightMeta.section) ?? Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER;

    if (leftSection !== rightSection) return leftSection - rightSection;
    const leftOrder = leftMeta?.order ?? Number.MAX_SAFE_INTEGER;
    const rightOrder = rightMeta?.order ?? Number.MAX_SAFE_INTEGER;
    if (leftOrder !== rightOrder) return leftOrder - rightOrder;
    return left.path.localeCompare(right.path, "fr");
  });
}

export function chapterSlug(path: string): string {
  return path.replace(/\.md$/, "").toLowerCase();
}

const HERMES_START_PATHS = [
  { intent: "Commencer au début", path: "README.md" },
  { intent: "Obtenir un premier résultat", path: "10-qualification-experimentation-premiere-valeur.md" },
  { intent: "Hermes est déjà installé", path: "01-diagnostic-et-offre.md" },
] as const;

export function hermesStartPoints<T extends { path: string }>(files: readonly T[]) {
  const available = new Map(files.map((file) => [file.path, file]));
  return HERMES_START_PATHS.flatMap(({ intent, path }) => {
    const file = available.get(path);
    const meta = CHAPTER_META[path];
    return file && meta ? [{ intent, file, meta }] : [];
  });
}

export function chapterPathFromSlug(slug: string): string | undefined {
  return Object.keys(CHAPTER_META).find((path) => chapterSlug(path) === slug);
}

export function chapterRedirectFromSlug(slug: string): string | undefined {
  return CHAPTER_REDIRECTS[slug as keyof typeof CHAPTER_REDIRECTS];
}import type { HermesChapterPath } from "@/lib/hermes/content";

