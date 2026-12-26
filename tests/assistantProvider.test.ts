import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { evaluateAssistantRateLimit } from "../lib/assistant/member";
import { AssistantProviderError, relayAssistantStream, requestAssistantCompletion, verifyMemberCredential } from "../lib/assistant/provider";

const memberKey = `sk-or-v1-${"b".repeat(64)}`;
const message = [{ role: "user" as const, content: "Aide-moi à préparer un message." }];

async function collectSourceFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? collectSourceFiles(path) : entry.isFile() && /\.(?:ts|tsx)$/u.test(entry.name) ? [path] : [];
  }));
  return nested.flat();
}

test("assistant never reads the server OpenRouter credential and never calls a provider without a member credential", async () => {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const paths = [
    ...(await collectSourceFiles(join(root, "lib/assistant"))),
    ...(await collectSourceFiles(join(root, "app/api/assistant"))),
  ];
  const source = (await Promise.all(paths.map((path) => readFile(path, "utf8")))).join("\n");
  assert.doesNotMatch(source, /process\.env\s*(?:\.|\[)\s*OPENROUTER_API_KEY/u);
  assert.doesNotMatch(source, /console\.(?:log|info|warn|error)/u);

  const originalFetch = globalThis.fetch;
  const previousServerKey = process.env.OPENROUTER_API_KEY;
  let calls = 0;
  process.env.OPENROUTER_API_KEY = "server-owned-secret-must-not-be-used";
  globalThis.fetch = (async () => {
    calls += 1;
    return new Response("unexpected", { status: 200 });
  }) as typeof fetch;
  try {
    await assert.rejects(
      requestAssistantCompletion({ credential: null, messages: message, signal: new AbortController().signal }),
      (error: unknown) => error instanceof AssistantProviderError && error.code === "missing_key",
    );
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (previousServerKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = previousServerKey;
  }
});

test("assistant provider maps unauthorized, no-credit and rate-limit responses without exposing body or key", async () => {
  const originalFetch = globalThis.fetch;
  for (const [status, code] of [[401, "invalid_key"], [402, "no_credit"], [429, "rate_limited"]] as const) {
    globalThis.fetch = (async () => new Response(memberKey, { status })) as typeof fetch;
    try {
      await assert.rejects(
        requestAssistantCompletion({ credential: { provider: "openrouter", key: memberKey }, messages: message, signal: new AbortController().signal }),
        (error: unknown) => error instanceof AssistantProviderError && error.code === code &&
          !error.message.includes(memberKey) && !error.message.includes(String(status)),
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  }
});

test("each personal provider uses its fixed host and an allow-listed model", async () => {
  const originalFetch = globalThis.fetch;
  const cases = [
    { provider: "openai" as const, key: `sk-proj-${"a".repeat(32)}`, url: "https://api.openai.com/v1/chat/completions", model: "gpt-6-luna", header: "authorization" },
    { provider: "anthropic" as const, key: `sk-ant-${"c".repeat(32)}`, url: "https://api.anthropic.com/v1/messages", model: "claude-sonnet-5-6", header: "x-api-key" },
    { provider: "openrouter" as const, key: memberKey, url: "https://openrouter.ai/api/v1/chat/completions", model: "openai/gpt-6-luna", header: "authorization" },
  ];
  try {
    for (const item of cases) {
      let observed: { url: string; init?: RequestInit } | undefined;
      globalThis.fetch = (async (input, init) => {
        observed = { url: String(input), init };
        return new Response("", { status: 200, headers: { "Content-Type": "text/event-stream" } });
      }) as typeof fetch;
      await requestAssistantCompletion({ credential: { provider: item.provider, key: item.key }, messages: message, signal: new AbortController().signal });
      assert.equal(observed?.url, item.url);
      assert.equal(new Headers(observed?.init?.headers).get(item.header), item.header === "authorization" ? `Bearer ${item.key}` : item.key);
      assert.equal(JSON.parse(String(observed?.init?.body)).model, item.model);
      assert.equal(observed?.url.includes(item.key), false);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("personal API keys are checked once against a free fixed model-list endpoint", async () => {
  const originalFetch = globalThis.fetch;
  const cases = [
    { provider: "openai" as const, key: `sk-proj-${"a".repeat(32)}`, url: "https://api.openai.com/v1/models?limit=1" },
    { provider: "anthropic" as const, key: `sk-ant-${"c".repeat(32)}`, url: "https://api.anthropic.com/v1/models?limit=1" },
    { provider: "openrouter" as const, key: memberKey, url: "https://openrouter.ai/api/v1/models?limit=1" },
  ];
  try {
    for (const item of cases) {
      let calls = 0;
      let observed: { url: string; init?: RequestInit } | undefined;
      globalThis.fetch = (async (input, init) => {
        calls += 1;
        observed = { url: String(input), init };
        return Response.json({ data: [] });
      }) as typeof fetch;
      assert.deepEqual(await verifyMemberCredential(item.provider, item.key), { ok: true });
      assert.equal(calls, 1);
      assert.equal(observed?.url, item.url);
      assert.equal(observed?.url.includes(item.key), false);
      assert.equal(new Headers(observed?.init?.headers).has("x-api-key") || new Headers(observed?.init?.headers).has("authorization"), true);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("assistant stream reports a cut stream and emits only text deltas", async () => {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ choices: [{ delta: { content: "première partie" } }] })}\r\n\r\n`));
      controller.close();
    },
  });
  let output = "";
  const result = await relayAssistantStream("openrouter", new Response(body), (text) => { output += text; }, new AbortController().signal);
  assert.equal(output, "première partie");
  assert.deepEqual(result, { complete: false, error: "stream_cut" });
});

test("Anthropic SSE is adapted to the same text stream", async () => {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Bonjour"}}\n\nevent: message_stop\ndata: {"type":"message_stop"}\n\n'));
      controller.close();
    },
  });
  let output = "";
  const result = await relayAssistantStream("anthropic", new Response(body), (text) => { output += text; }, new AbortController().signal);
  assert.equal(output, "Bonjour");
  assert.deepEqual(result, { complete: true, error: null });
});

test("assistant rate limit is fail-closed and checks both windows", async () => {
  const calls: Array<{ name: string; values: { p_max_per_window: number; p_window_seconds: number } }> = [];
  const allowed = await evaluateAssistantRateLimit("member-a", "a-long-rate-limit-pepper", {
    async rpc(name, values) {
      calls.push({ name, values });
      return { data: true, error: null };
    },
  });
  assert.equal(allowed, true);
  assert.deepEqual(calls.map(({ values }) => [values.p_max_per_window, values.p_window_seconds]), [[12, 60], [120, 3_600]]);

  let deniedCalls = 0;
  const denied = await evaluateAssistantRateLimit("member-a", "a-long-rate-limit-pepper", {
    async rpc() {
      deniedCalls += 1;
      return { data: false, error: null };
    },
  });
  assert.equal(denied, false);
  assert.equal(deniedCalls, 1);
  assert.equal(await evaluateAssistantRateLimit("member-a", "short", { async rpc() { return { data: true, error: null }; } }), false);
});
