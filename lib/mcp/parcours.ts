import { BLOCS_DATA } from "@/lib/blocCatalog";
import { collectBlocsDocuments, collectFondationsDocuments, collectProtocoleDocuments, type KnowledgeDocument } from "@/lib/knowledge/sources";
import { canAccess, type McpTier } from "@/lib/mcpAccess";
import { createMcpSupabaseAdmin } from "@/lib/mcp/supabaseAdmin";
import type { McpAuthContext } from "@/lib/mcp/auth";

type ParcoursChapter = { id: string; title: string; href: string };
type ParcoursStage = { number: number; id: string; name: string; chapters: ParcoursChapter[] };
type StageSpec = { number: number; id: string; name: string; blocId?: string };

const STAGE_SPECS: readonly StageSpec[] = [
  { number: 0, id: "comprendre", name: "Comprendre" },
  { number: 1, id: "trouver", name: "Trouver", blocId: "1" },
  { number: 2, id: "vendre", name: "Vendre", blocId: "5" },
  { number: 3, id: "cadrer", name: "Cadrer", blocId: "3" },
  { number: 4, id: "sequiper", name: "S'équiper", blocId: "2" },
  { number: 5, id: "construire", name: "Construire", blocId: "6" },
  { number: 6, id: "distiller", name: "Distiller", blocId: "4" },
  { number: 7, id: "faire-tourner", name: "Faire tourner", blocId: "7" },
  { number: 8, id: "deleguer", name: "Déléguer" },
];

function chapterFromDocument(document: KnowledgeDocument): ParcoursChapter {
  const id = document.sourceId;
  if (document.source === "blocs") {
    const bloc = BLOCS_DATA.find((item) => item.sections.some((section) => section.id === id));
    return { id, title: document.title.replace(/^Bloc\s+\d+\s*:\s*/u, ""), href: bloc ? `/blocs/${bloc.id}/lire?chapter=${encodeURIComponent(id)}` : "/blocs" };
  }
  if (document.source === "fondations") {
    const sectionId = id.replace(/^introduction:/u, "");
    return { id, title: document.title, href: `/beginner/${encodeURIComponent(sectionId)}` };
  }
  return { id, title: document.title, href: "/protocole" };
}

async function collectStages(tier: McpTier): Promise<ParcoursStage[]> {
  const [blocks, foundations, protocol] = await Promise.all([
    collectBlocsDocuments(),
    collectFondationsDocuments(),
    collectProtocoleDocuments(),
  ]);
  const stages = new Map<string, ParcoursChapter[]>();
  const allowed = (document: KnowledgeDocument) => canAccess(tier, document.tier);
  const foundationChapters = foundations.filter((document) => document.metadata?.kind === "chapter" && allowed(document));
  const protocolChapters = protocol.filter(allowed);
  stages.set("comprendre", [...protocolChapters, ...foundationChapters].map(chapterFromDocument));
  for (const spec of STAGE_SPECS) {
    if (!spec.blocId) continue;
    const chapters = blocks.filter((document) => {
      if (!allowed(document) || document.metadata?.kind !== "chapter") return false;
      const bloc = BLOCS_DATA.find((item) => item.sections.some((section) => section.id === document.sourceId));
      return bloc?.id === spec.blocId;
    });
    stages.set(spec.id, chapters.map(chapterFromDocument));
  }
  return STAGE_SPECS.map((stage) => ({
    number: stage.number,
    id: stage.id,
    name: stage.name,
    chapters: stages.get(stage.id) ?? [],
  }));
}

export async function getParcoursForMember(auth: McpAuthContext): Promise<{
  stages: ParcoursStage[];
  completedChapterIds: string[] | null;
  nextChapter: ParcoursChapter | null;
}> {
  const stages = await collectStages(auth.tier);
  let completedChapterIds: string[] | null = null;
  try {
    const admin = createMcpSupabaseAdmin({ timeoutMs: 2_500 });
    const { data, error } = await admin.from("progress").select("item_id").eq("user_id", auth.userId).limit(2_000);
    if (!error && Array.isArray(data)) {
      const allowedIds = new Set(stages.flatMap((stage) => stage.chapters.map((chapter) => chapter.id)));
      completedChapterIds = data
        .map((row) => row.item_id)
        .filter((id): id is string => typeof id === "string" && allowedIds.has(id));
    }
  } catch {
    completedChapterIds = null;
  }
  const completed = completedChapterIds ? new Set(completedChapterIds) : null;
  const nextChapter = completed
    ? stages.flatMap((stage) => stage.chapters).find((chapter) => !completed.has(chapter.id)) ?? null
    : null;
  return { stages, completedChapterIds, nextChapter };
}
