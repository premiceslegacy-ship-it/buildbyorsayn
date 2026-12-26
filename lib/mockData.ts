import lessonsFile from "./blocLessons.json";
import type { BlocSection, LessonRecord, SectionLesson } from "./blocCatalog";
import { BLOCS_DATA as BLOC_CATALOG } from "./blocCatalog";
import { coffreChapterMarkdown, coffreIntroductionMarkdown, type CoffreBlockId, type CoffreSectionId } from "./coffre/content";

// Private lesson data. The playbackId never leaves the server: only the
// duration and deliverables are attached to a section.
const LESSONS_BY_SECTION = new Map<string, LessonRecord>(
  (lessonsFile.lessons as LessonRecord[]).map((lesson) => [lesson.sectionId, lesson])
);

function lessonFor(sectionId: string): SectionLesson | undefined {
  const lesson = LESSONS_BY_SECTION.get(sectionId);
  if (!lesson?.playbackId || !lesson.durationSeconds) return undefined;
  return { durationSeconds: lesson.durationSeconds, deliverables: lesson.deliverables };
}

/** Skills téléchargeables proposés dans un chapitre. Titres et ordre viennent du catalogue, le texte vient de content/coffre. */
const SKILL_FILES: Partial<Record<string, BlocSection["skillFiles"]>> = {
  "b6-s3": [
    { slug: "premium-orsayn-design", title: "Premium Orsayn Design", description: "Le métier du design : pages, applications, documents, textes et contrôles." },
    { slug: "backend-orsayn", title: "Backend Orsayn", description: "Le métier du backend : comptes, droits, données, paiements et sécurité." },
  ],
  "b6-s4": [
    { slug: "oracle-by-orsayn", title: "ORACLE by Orsayn", description: "Le skill qui cadre le projet et appelle les autres au bon moment." },
  ],
};

export const BLOCS_DATA = BLOC_CATALOG.map((bloc) => ({
  ...bloc,
  introduction: coffreIntroductionMarkdown(bloc.id as CoffreBlockId),
  sections: bloc.sections.map(({ id, title }) => {
    const lesson = lessonFor(id);
    const skillFiles = SKILL_FILES[id];
    return { id, title, content: coffreChapterMarkdown(id as CoffreSectionId), ...(skillFiles && { skillFiles }), lesson };
  }),
}));
