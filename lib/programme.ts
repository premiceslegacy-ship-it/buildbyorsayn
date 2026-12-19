import { SECTIONS } from "@/app/beginner/sections.data";
import { BLOCS_DATA } from "@/lib/blocCatalog";
import { canReadBlocSection } from "@/lib/blocAccess";
import { normalizeProfileTier } from "@/lib/mcpAccess";
import { PHASES } from "@/lib/protocoleContent";
import { BLOC_THEMES, FONDATIONS_THEMES, HORS_SERIE_THEME } from "@/lib/themes";

export type ProgrammeCard = {
  id: string;
  title: string;
  href: string;
  image: string;
  meta: string;
  locked: boolean;
  description?: string;
};

/** `feature` : la rangée n'a qu'une carte, montrée en grand (section à part, façon Apple TV). */
export type ProgrammeSection = { id: string; title: string; description: string; cards: ProgrammeCard[]; feature?: boolean };

export const HORS_SERIE_HREF = "/hors-serie";

export function programmeForTier(rawTier: string | null): ProgrammeSection[] {
  const tier = normalizeProfileTier(rawTier);
  const foundationsAllowed = tier === "beginner" || tier === "full";
  const foundations = [
    { id: "fondations-1", title: FONDATIONS_THEMES["fondations-1"].theme, description: FONDATIONS_THEMES["fondations-1"].sousTitre, href: "/beginner#mindset", image: "/da/mini/fondations-1.jpg", count: SECTIONS.slice(0, 5).length },
    { id: "fondations-2", title: FONDATIONS_THEMES["fondations-2"].theme, description: FONDATIONS_THEMES["fondations-2"].sousTitre, href: "/beginner#penser", image: "/da/mini/fondations-2.jpg", count: SECTIONS.slice(5).length },
    { id: "protocole", title: FONDATIONS_THEMES.protocole.theme, description: FONDATIONS_THEMES.protocole.sousTitre, href: "/protocole", image: "/da/mini/protocole.jpg", count: PHASES.length, phases: true },
  ].map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    href: item.href,
    image: item.image,
    meta: `${item.count} ${item.phases ? "phases" : "chapitres"}`,
    locked: !foundationsAllowed,
  }));

  const blocs = BLOCS_DATA.map((bloc) => ({
    id: `bloc-${bloc.id}`,
    title: bloc.titre.replace(/^Bloc \d+\s*:\s*/, ""),
    description: BLOC_THEMES[bloc.id]?.sousTitre,
    href: `/blocs/${bloc.id}`,
    image: `/da/mini/b${bloc.displayNumber}.jpg`,
    meta: `${bloc.sections.length} chapitres`,
    locked: !bloc.sections.some((section) => canReadBlocSection(tier, bloc.id, section.id)),
  }));

  const horsSerie: ProgrammeCard = {
    id: "hors-serie",
    title: HORS_SERIE_THEME.video,
    description: HORS_SERIE_THEME.description,
    href: HORS_SERIE_HREF,
    image: "/da/mini/hors-serie.jpg",
    meta: HORS_SERIE_THEME.meta,
    locked: !foundationsAllowed,
  };

  return [
    { id: "fondations", title: HORS_SERIE_THEME.titre, description: HORS_SERIE_THEME.sousTitre, cards: [horsSerie], feature: true },
    { id: "commencer", title: "Commencer ici", description: "Trois vidéos pour poser les bases, avant les sept blocs.", cards: foundations },
    { id: "blocs", title: "Les sept blocs", description: "Des vidéos par bloc, dans l'ordre. Chaque chapitre a son texte.", cards: blocs },
  ];
}


export function completedBlocCount(sectionIds: readonly string[]) {
  const completed = new Set(sectionIds);
  return BLOCS_DATA.filter((bloc) => bloc.sections.length > 0 && bloc.sections.every((section) => completed.has(section.id))).length;
}
