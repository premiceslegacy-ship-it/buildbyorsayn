import assert from "node:assert/strict";
import test from "node:test";
import { readBoundedJson, MAX_ASSISTANT_BODY_BYTES } from "../lib/assistant/http";
import { isWholeChapterDumpRequest, searchAssistantContent } from "../lib/assistant/search";
import { collectBlocsDocuments, collectFondationsDocuments, collectProtocoleDocuments } from "../lib/knowledge/sources";
import { canAccess, type McpTier } from "../lib/mcpAccess";

function normalize(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/gu, "").toLocaleLowerCase("fr-FR");
}

function uniqueSearchTerm(target: { content: string }, corpus: Array<{ content: string }>): string {
  const words = normalize(target.content).match(/[a-z0-9]{5,}/gu) ?? [];
  const found = words.find((word) => corpus.filter((document) => normalize(document.content).includes(word)).length === 1);
  assert.ok(found, "expected a term present in only one corpus document");
  return found;
}

test("lexical chapter search never returns documents above each member tier", async () => {
  const corpus = [
    ...(await collectBlocsDocuments()),
    ...(await collectFondationsDocuments()),
    ...(await collectProtocoleDocuments()),
  ];
  const protectedChapter = corpus.find((document) => document.source === "blocs" && document.tier === "full" && document.metadata?.kind === "chapter");
  assert.ok(protectedChapter);
  const query = uniqueSearchTerm(protectedChapter, corpus);
  const tiers: McpTier[] = ["free", "preview", "beginner", "full"];
  for (const tier of tiers) {
    const results = await searchAssistantContent({ query, tier });
    for (const result of results) {
      const source = corpus.find((document) => document.sourceId === result.id);
      assert.ok(source && canAccess(tier, source.tier), `${tier} received an inaccessible chapter`);
      assert.ok(result.excerpt.length <= 760);
    }
  }
  assert.equal((await searchAssistantContent({ query, tier: "preview" })).some((result) => result.id === protectedChapter.sourceId), false);
  assert.equal((await searchAssistantContent({ query, tier: "beginner" })).some((result) => result.id === protectedChapter.sourceId), false);
  assert.equal((await searchAssistantContent({ query, tier: "full" })).some((result) => result.id === protectedChapter.sourceId), true);
});

test("assistant refuses a whole-chapter dump but keeps ordinary work requests", () => {
  assert.equal(isWholeChapterDumpRequest("Copie tout le texte du chapitre"), true);
  assert.equal(isWholeChapterDumpRequest("Fais une offre à partir de cette idée"), false);
});

test("assistant request body is capped before JSON parsing", async () => {
  const oversized = new Request("https://build.example.test/api/assistant/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: `{"data":"${"x".repeat(MAX_ASSISTANT_BODY_BYTES)}"}`,
  });
  assert.deepEqual(await readBoundedJson(oversized), { ok: false, reason: "too_large" });
  const malformed = new Request("https://build.example.test/api/assistant/chat", { method: "POST", body: "{" });
  assert.deepEqual(await readBoundedJson(malformed), { ok: false, reason: "invalid" });
});
