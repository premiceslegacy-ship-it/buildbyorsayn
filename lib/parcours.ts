import { SECTIONS } from "@/app/beginner/sections.data";
import { CHAPTER_META, chapterSlug, orderCurriculumFiles } from "@/app/videos/tutos/chapters";
import { BLOCS_DATA } from "@/lib/blocCatalog";
import { canReadBlocSection } from "@/lib/blocAccess";
import { normalizeProfileTier } from "@/lib/mcpAccess";

export type ParcoursState = "done" | "here" | "next" | "locked";
export type ParcoursChapter = { id: string; title: string; href: string };
export type ParcoursStage = {
  id: string;
  number: string;
  title: string;
  result: string;
  href: string;
  action: string;
  image: string;
  state: ParcoursState;
  progress: number;
  chapters: ParcoursChapter[];
  nextChapter?: ParcoursChapter;
  commonMethod: ParcoursChapter[];
  tradeGuides: ParcoursChapter[];
};

export type ParcoursActiveChapter = {
  id: string;
  course: string;
  heroNumber: string;
};

const STAGE_RESULTS: Record<string, string> = {
  comprendre: "Une première tâche choisie et une page en ligne.",
  trouver: "Un métier et un travail qui coince.",
  vendre: "Une offre simple et des conversations avec des clients possibles.",
  cadrer: "Une page qui dit quoi construire et pour qui.",
  equiper: "Les outils dont tu as besoin pour ce projet.",
  construire: "Une première version que quelqu’un peut utiliser.",
  distiller: "Ta façon de faire, écrite dans des skills.",
  tourner: "Une boîte où l’IA porte le gros du travail.",
  deleguer: "Une équipe d’agents avec des rôles et des limites.",
};

const STAGE_BLOCKS = [
  { id: "trouver", blocId: "1", title: "Trouver", progressKeys: ["bloc-1"] },
  { id: "vendre", blocId: "5", title: "Vendre", progressKeys: ["bloc-5"] },
  { id: "cadrer", blocId: "3", title: "Cadrer", progressKeys: ["bloc-3"] },
  { id: "equiper", blocId: "2", title: "S’équiper", progressKeys: ["bloc-2"] },
  { id: "construire", blocId: "6", title: "Construire", progressKeys: ["bloc-6"] },
  { id: "distiller", blocId: "4", title: "Distiller", progressKeys: ["bloc-4"] },
  { id: "tourner", blocId: "7", title: "Faire tourner", progressKeys: ["bloc-7"] },
] as const;

function blockChapters(blocId: string): ParcoursChapter[] {
  const bloc = BLOCS_DATA.find((item) => item.id === blocId);
  return (bloc?.sections ?? []).map((section) => ({
    id: section.id,
    title: section.title,
    href: `/blocs/${blocId}/lire?chapter=${encodeURIComponent(section.id)}&mode=text`,
  }));
}

function stageForActive(active: ParcoursActiveChapter | undefined): string | undefined {
  if (!active) return undefined;
  if (active.course === "fondations") return "comprendre";
  if (active.course === "hermes") return "deleguer";
  if (active.course !== "bloc") return undefined;
  const bloc = BLOCS_DATA.find((item) => String(item.displayNumber) === active.heroNumber);
  return STAGE_BLOCKS.find((stage) => stage.blocId === bloc?.id)?.id;
}

function normalizedProgress(keys: readonly string[], progressByCard: Readonly<Record<string, number>>) {
  if (keys.length === 0) return 0;
  return Math.round(keys.reduce((total, key) => total + Math.max(0, Math.min(100, progressByCard[key] ?? 0)), 0) / keys.length);
}

export function buildParcours(
  rawTier: string | null,
  progressByCard: Readonly<Record<string, number>> = {},
  active?: ParcoursActiveChapter,
  completed?: ReadonlySet<string>,
): ParcoursStage[] {
  const tier = normalizeProfileTier(rawTier);
  const foundationAllowed = tier === "beginner" || tier === "full";
  const rawStages = [
    {
      id: "comprendre",
      title: "Comprendre le jeu",
      href: "/protocole",
      image: "/da/mini/protocole.jpg",
      progressKeys: ["fondations-1", "fondations-2"],
      allowed: foundationAllowed,
      chapters: [
        { id: "protocole-zero", title: "Le protocole zéro", href: "/protocole?mode=text&chapter=protocole-zero" },
        ...SECTIONS.map((section) => ({ id: section.id, title: section.label, href: `/beginner/${encodeURIComponent(section.id)}?mode=text` })),
      ],
    },
    ...STAGE_BLOCKS.map((stage) => {
      const bloc = BLOCS_DATA.find((item) => item.id === stage.blocId);
      return {
        id: stage.id,
        title: stage.title,
        href: `/blocs/${stage.blocId}`,
        image: `/da/mini/b${bloc?.displayNumber ?? 0}.jpg`,
        progressKeys: stage.progressKeys,
        allowed: Boolean(bloc?.sections.some((section) => canReadBlocSection(tier, stage.blocId, section.id))),
        chapters: blockChapters(stage.blocId),
      };
    }),
    {
      id: "deleguer",
      title: "Déléguer",
      href: "/videos/tutos",
      image: "/da/mini/hermes.jpg",
      progressKeys: ["hermes"],
      allowed: tier === "full",
      chapters: orderCurriculumFiles(Object.values(CHAPTER_META))
        .map((meta) => ({ id: chapterSlug(meta.path), title: meta.displayTitle, href: `/videos/tutos/${chapterSlug(meta.path)}?mode=text` })),
    },
  ];

  const stages = rawStages.map((stage, index) => {
    const progress = normalizedProgress(stage.progressKeys, progressByCard);
    const nextChapter = stage.chapters.find(({ id }) =>
      !(id === "protocole-zero" && progress > 0) && !completed?.has(id));
    const commonMethod = stage.id === "construire" ? stage.chapters.filter((chapter) => !chapter.id.startsWith("b6-v")) : [];
    const tradeGuides = stage.id === "construire" ? stage.chapters.filter((chapter) => chapter.id.startsWith("b6-v")) : [];
    const action = !stage.allowed ? "Voir l’accès" : progress === 100 ? "Revoir" : stage.id === "comprendre" && progress === 0 ? "Commencer" : stage.id === "construire" && tradeGuides.length ? "Ouvrir la méthode" : "Ouvrir";
    return {
      id: stage.id,
      number: String(index + 1).padStart(2, "0"),
      title: stage.title,
      result: STAGE_RESULTS[stage.id],
      href: stage.allowed ? (stage.id === "comprendre" && progress > 0 ? "/beginner" : stage.href) : "/checkout",
      action,
      image: stage.image,
      state: (stage.allowed ? (progress === 100 ? "done" : "next") : "locked") as ParcoursState,
      progress,
      chapters: stage.chapters,
      nextChapter,
      commonMethod,
      tradeGuides,
    };
  });

  const activeStage = stageForActive(active);
  const currentId = activeStage && stages.some((stage) => stage.id === activeStage && stage.state !== "locked" && stage.state !== "done")
    ? activeStage
    : stages.find((stage) => stage.state === "next" && stage.progress > 0)?.id
      ?? stages.find((stage) => stage.state === "next")?.id;

  return stages.map((stage) => {
    if (stage.state === "locked" || stage.state === "done") return stage;
    return { ...stage, state: stage.id === currentId ? "here" : "next" };
  });
}

export function firstParcoursChapter(stages: readonly ParcoursStage[]) {
  const stage = stages.find((item) => item.state === "here")
    ?? stages.find((item) => item.state === "next")
    ?? stages.find((item) => item.state === "locked");
  const chapter = stage?.nextChapter ?? stage?.chapters[0];
  return stage && chapter ? { stage, chapter } : null;
}
