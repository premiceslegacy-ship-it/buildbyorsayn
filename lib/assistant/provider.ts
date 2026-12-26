import { z } from "zod";
import { isMemberCredentialKey, type AssistantCredential, type AssistantProvider } from "@/lib/assistant/security";

export const ASSISTANT_MODEL_BY_PROVIDER: Readonly<Record<AssistantProvider, string>> = Object.freeze({
  openai: "gpt-6-luna",
  anthropic: "claude-sonnet-5-6",
  openrouter: "openai/gpt-6-luna",
});

const PROVIDER_URLS: Readonly<Record<AssistantProvider, string>> = Object.freeze({
  openai: "https://api.openai.com/v1/chat/completions",
  anthropic: "https://api.anthropic.com/v1/messages",
  openrouter: "https://openrouter.ai/api/v1/chat/completions",
});

const KEY_TEST_URLS: Readonly<Record<AssistantProvider, string>> = Object.freeze({
  openai: "https://api.openai.com/v1/models?limit=1",
  anthropic: "https://api.anthropic.com/v1/models?limit=1",
  openrouter: "https://openrouter.ai/api/v1/models?limit=1",
});

const OPENAI_FRAME_SCHEMA = z.object({
  choices: z.array(z.object({
    delta: z.object({ content: z.string().optional() }).passthrough(),
  }).passthrough()).optional(),
}).passthrough();
const ANTHROPIC_FRAME_SCHEMA = z.object({
  type: z.literal("content_block_delta"),
  delta: z.object({ type: z.literal("text_delta"), text: z.string() }).passthrough(),
}).passthrough();

export class AssistantProviderError extends Error {
  constructor(public readonly code: "missing_key" | "invalid_key" | "no_credit" | "rate_limited" | "unavailable", public readonly status = 503) {
    super(code);
    this.name = "AssistantProviderError";
  }
}

export type CredentialVerification = { ok: true } | { ok: false; code: "invalid_key" | "rate_limited" | "unavailable" };

function providerHeaders(provider: AssistantProvider, key: string): HeadersInit {
  if (provider === "anthropic") {
    return {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    };
  }
  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Accept: "text/event-stream",
  };
}

function verificationHeaders(provider: AssistantProvider, key: string): HeadersInit {
  if (provider === "anthropic") {
    return { Accept: "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" };
  }
  return { Authorization: `Bearer ${key}`, Accept: "application/json" };
}

function providerFailure(status: number): CredentialVerification {
  if (status === 401 || status === 403) return { ok: false, code: "invalid_key" };
  if (status === 429) return { ok: false, code: "rate_limited" };
  return { ok: false, code: "unavailable" };
}

export async function verifyMemberCredential(
  provider: AssistantProvider,
  key: string,
  signal?: AbortSignal,
): Promise<CredentialVerification> {
  if (!isMemberCredentialKey(provider, key)) return { ok: false, code: "invalid_key" };
  let response: Response;
  try {
    response = await fetch(KEY_TEST_URLS[provider], {
      method: "GET",
      redirect: "error",
      headers: verificationHeaders(provider, key),
      signal: AbortSignal.any([signal ?? new AbortController().signal, AbortSignal.timeout(8_000)]),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    return { ok: false, code: "unavailable" };
  }
  await response.body?.cancel().catch(() => undefined);
  return response.ok ? { ok: true } : providerFailure(response.status);
}

function completionBody(input: {
  credential: AssistantCredential;
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
}): Record<string, unknown> {
  const model = ASSISTANT_MODEL_BY_PROVIDER[input.credential.provider];
  if (input.credential.provider === "anthropic") {
    const system = input.messages.filter((message) => message.role === "system").map((message) => message.content).join("\n\n");
    const messages = input.messages.filter((message) => message.role !== "system");
    return { model, max_tokens: 1_200, stream: true, system, messages };
  }
  return { model, max_completion_tokens: 1_200, stream: true, messages: input.messages };
}

export async function requestAssistantCompletion(input: {
  credential: AssistantCredential | null;
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
  signal: AbortSignal;
}): Promise<Response> {
  if (!input.credential) throw new AssistantProviderError("missing_key", 401);
  if (!isMemberCredentialKey(input.credential.provider, input.credential.key)) throw new AssistantProviderError("invalid_key", 401);
  let response: Response;
  try {
    response = await fetch(PROVIDER_URLS[input.credential.provider], {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.any([input.signal, AbortSignal.timeout(45_000)]),
      headers: providerHeaders(input.credential.provider, input.credential.key),
      body: JSON.stringify(completionBody(input)),
    });
  } catch (error) {
    if (input.signal.aborted) throw error;
    throw new AssistantProviderError("unavailable", 503);
  }
  if (response.ok && response.body) return response;
  await response.body?.cancel().catch(() => undefined);
  if (response.status === 401 || response.status === 403) throw new AssistantProviderError("invalid_key", 401);
  if (response.status === 402) throw new AssistantProviderError("no_credit", 402);
  if (response.status === 429) throw new AssistantProviderError("rate_limited", 429);
  throw new AssistantProviderError("unavailable", 503);
}

export type StreamResult = { complete: boolean; error: "stream_cut" | null };

export async function relayAssistantStream(
  provider: AssistantProvider,
  response: Response,
  onText: (text: string) => void,
  signal: AbortSignal,
): Promise<StreamResult> {
  if (!response.body) return { complete: false, error: "stream_cut" };
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let totalBytes = 0;
  let complete = false;
  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > 160_000) return { complete: false, error: "stream_cut" };
      buffer += decoder.decode(value, { stream: true });
      let boundary = /\r?\n\r?\n/u.exec(buffer);
      while (boundary) {
        const frame = buffer.slice(0, boundary.index);
        buffer = buffer.slice(boundary.index + boundary[0].length);
        let eventName = "";
        const data: string[] = [];
        for (const line of frame.split(/\r?\n/u)) {
          if (line.startsWith("event:")) eventName = line.slice(6).trim();
          else if (line.startsWith("data:")) data.push(line.slice(5).trim());
        }
        const payload = data.join("\n");
        if (provider === "anthropic") {
          if (eventName === "message_stop") {
            await reader.cancel().catch(() => undefined);
            complete = true;
            return { complete: true, error: null };
          }
          if (eventName === "error") return { complete: false, error: "stream_cut" };
          if (payload && payload.length <= 32_000) {
            try {
              const parsed = ANTHROPIC_FRAME_SCHEMA.safeParse(JSON.parse(payload) as unknown);
              if (parsed.success) onText(parsed.data.delta.text);
              else {
                const event = z.object({ type: z.string() }).passthrough().safeParse(JSON.parse(payload) as unknown);
                if (event.success && event.data.type === "error") return { complete: false, error: "stream_cut" };
                if (event.success && event.data.type === "message_stop") {
                  await reader.cancel().catch(() => undefined);
                  complete = true;
                  return { complete: true, error: null };
                }
              }
            } catch {
              // Ignore non-JSON keepalive frames and inspect the next event.
            }
          }
        } else if (payload === "[DONE]") {
          await reader.cancel().catch(() => undefined);
          complete = true;
          return { complete: true, error: null };
        } else if (payload && payload.length <= 32_000) {
          try {
            const parsed = OPENAI_FRAME_SCHEMA.safeParse(JSON.parse(payload) as unknown);
            if (parsed.success) {
              const text = parsed.data.choices?.[0]?.delta.content;
              if (text) onText(text);
            }
          } catch {
            // Ignore non-JSON keepalive frames and inspect the next event.
          }
        }
        boundary = /\r?\n\r?\n/u.exec(buffer);
      }
      if (buffer.length > 40_000) return { complete: false, error: "stream_cut" };
    }
  } finally {
    if (!complete) await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
  return { complete, error: complete ? null : "stream_cut" };
}
