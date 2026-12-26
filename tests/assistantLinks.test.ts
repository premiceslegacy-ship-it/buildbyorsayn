import assert from "node:assert/strict";
import test from "node:test";
import {
  CHATGPT_HOME,
  CHATGPT_CONNECTOR_HELP,
  chatgptPrefill,
  claudeConnectorInstallUrl,
  claudePrefillUrl,
} from "../lib/assistant/externalLinks";

const privateChapterBody = "Texte complet privé du chapitre qui ne doit pas se trouver dans le lien.";

test("Claude receives only the question and public chapter reference, never a chapter body", () => {
  const question = "Aide-moi à préparer mon premier message.";
  const chapterTitle = "Envoie le premier message";
  const url = new URL(claudePrefillUrl({ question, chapterTitle }));
  const prefill = url.searchParams.get("q") ?? "";
  assert.equal(url.origin, "https://claude.ai");
  assert.equal(url.pathname, "/new");
  assert.match(prefill, /Aide-moi à préparer mon premier message/u);
  assert.match(prefill, /Référence BUILD : Envoie le premier message/u);
  assert.equal(prefill.includes(privateChapterBody), false);
});

test("ChatGPT opens its official home and copies only the question with a chapter reference", () => {
  const route = chatgptPrefill({ question: "Aide-moi à préparer mon premier message.", chapterTitle: "Envoie le premier message" });
  assert.equal(route.url, CHATGPT_HOME);
  assert.equal(route.promptNeedsCopy, true);
  assert.match(route.prompt, /Aide-moi à préparer mon premier message/u);
  assert.match(route.prompt, /Référence BUILD : Envoie le premier message/u);
  assert.equal(route.prompt.includes(privateChapterBody), false);
  assert.equal(CHATGPT_CONNECTOR_HELP, "https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt");
  assert.equal(new URL(route.url).searchParams.has("q"), false);
});

test("Claude connector install URL carries only the BUILD MCP endpoint", () => {
  const mcpUrl = "https://build.example.test/api/mcp";
  const url = new URL(claudeConnectorInstallUrl(mcpUrl));
  assert.equal(url.origin, "https://claude.ai");
  assert.equal(url.searchParams.get("modal"), "add-custom-connector");
  assert.equal(url.searchParams.get("connectorName"), "BUILD");
  assert.equal(url.searchParams.get("connectorUrl"), mcpUrl);
});
