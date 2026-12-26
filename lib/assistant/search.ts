import { collectBlocsDocuments, collectFondationsDocuments, collectProtocoleDocuments, type KnowledgeDocument } from "@/lib/knowledge/sources";
import { canAccess, type McpTier } from "@/lib/mcpAccess";
import { BLOCS_DATA } from "@/lib/blocCatalog";
import { ASSISTANT_STAGE_BY_BLOCK } from "@/lib/assistant/stages";

export type AssistantSource = { id: string; title: string; stage: string; href: string; excerpt: string };
export type AssistantChapter = { id: string; title: string; stage: string };
type CorpusItem = KnowledgeDocument & { stage: string; href: string };

let corpusPromise: Promise<CorpusItem[]> | null = null;


function buildCorpus(): Promise<CorpusItem[]> {
  if (!corpusPromise) {
    corpusPromise = Promise.all([
      collectBlocsDocuments(),
      collectFondationsDocuments(),
      collectProtocoleDocuments(),
    ]).then(([blocks, foundations, protocol]) => {
      const blockItems = blocks.map((document) => {
        const bloc = BLOCS_DATA.find((item) => item.sections.some((section) => section.id === document.sourceId));
        const id = document.sourceId;
        return {
          ...document,
          stage: bloc ? ASSISTANT_STAGE_BY_BLOCK[bloc.id] ?? "BUILD" : "BUILD",
          href: bloc ? `/blocs/${bloc.id}/lire?chapter=${encodeURIComponent(id)}` : "/blocs",
        };
      });
      const foundationItems = foundations.map((document) => {
        const id = document.sourceId.replace(/^introduction:/u, "");
        return { ...document, stage: "Comprendre", href: `/beginner/${encodeURIComponent(id)}` };
      });
      const protocolItems = protocol.map((document) => ({
        ...document,
        stage: "Comprendre",
        href: "/protocole",
      }));
      return [...protocolItems, ...foundationItems, ...blockItems];
    }).catch((error: unknown) => {
      corpusPromise = null;
      throw error;
    });
  }
  return corpusPromise;
}

function normalize(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/gu, "").toLocaleLowerCase("fr-FR");
}

const STOP_WORDS = new Set("alors avec avoir bien comme dans donc elle elles est et eux faire fait faut ici il ils je la le les leur lui mais me meme mes moi mon ne nos notre nous on ou par pas pour que quel quelle quels quelles qui sa sans se ses si soi sont sous sur ta te tes ton tu un une vos votre vous y ce cet cette ces".split(" "));

function terms(value: string): string[] {
  return [...new Set(normalize(value).match(/[a-z0-9]{3,}/gu) ?? [])]
    .filter((term) => !STOP_WORDS.has(term))
    .slice(0, 40);
}

function excerptFor(content: string, searchTerms: readonly string[]): { text: string; score: number } {
  const paragraphs = content.split(/\n\s*\n/u).map((text) => text.trim()).filter(Boolean);
  let best = "";
  let bestScore = 0;
  for (const paragraph of paragraphs) {
    const normalized = normalize(paragraph);
    const score = searchTerms.reduce((sum, term) => sum + (normalized.includes(term) ? 1 : 0), 0);
    if (score > bestScore) {
      best = paragraph;
      bestScore = score;
    }
  }
  if (!best) return { text: "", score: 0 };
  if (best.length <= 760) return { text: best, score: bestScore };
  return { text: `${best.slice(0, 757).trimEnd()}…`, score: bestScore };
}

export async function searchAssistantContent(input: {
  query: string;
  tier: McpTier;
  chapterId?: string | null;
}): Promise<AssistantSource[]> {
  const query = input.query.trim().slice(0, 1_500);
  const searchTerms = terms(query);
  if (searchTerms.length === 0) return [];
  const corpus = await buildCorpus();
  const matches: Array<{ source: AssistantSource; score: number }> = [];
  for (const document of corpus) {
    if (!canAccess(input.tier, document.tier)) continue;
    const excerpt = excerptFor(document.content, searchTerms);
    if (!excerpt.score) continue;
    const titleScore = searchTerms.reduce((sum, term) => sum + (normalize(document.title).includes(term) ? 3 : 0), 0);
    const currentBoost = input.chapterId === document.sourceId ? 5 : 0;
    matches.push({
      source: {
        id: document.sourceId,
        title: document.title.replace(/^Bloc\s+\d+\s*:\s*/u, ""),
        stage: document.stage,
        href: document.href,

        excerpt: excerpt.text,
      },
      score: excerpt.score + titleScore + currentBoost,
    });
  }
  return matches
    .sort((left, right) => right.score - left.score || left.source.title.localeCompare(right.source.title, "fr"))
    .slice(0, 4)
    .map(({ source }) => source);
}

export async function resolveAssistantChapter(
  chapterId: string | null | undefined,
  tier: McpTier,
): Promise<AssistantChapter | null> {
  if (!chapterId) return null;
  const document = (await buildCorpus()).find((item) => item.sourceId === chapterId && canAccess(tier, item.tier));
  if (!document) return null;
  return {
    id: document.sourceId,
    title: document.title.replace(/^Bloc\s+\d+\s*:\s*/u, ""),
    stage: document.stage,
  };
}

export function isWholeChapterDumpRequest(query: string): boolean {
  const normalized = normalize(query);
  return /\b(tout|integralite|integral|entier|entierement|mot pour mot|copie|copier|reproduis|reproduire|texte complet|chapitre complet)\b/u.test(normalized) &&
    /\b(chapitre|contenu|texte|page|cours|formation)\b/u.test(normalized);
}
