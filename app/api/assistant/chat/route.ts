import { cookies } from "next/headers";
import { z } from "zod";
import { assistantEvent, assistantJson, readBoundedJson } from "@/lib/assistant/http";
import { getAssistantMember, assistantRateLimit, hasSameOrigin } from "@/lib/assistant/member";
import { ASSISTANT_KEY_COOKIE, readMemberCredential } from "@/lib/assistant/security";
import { isWholeChapterDumpRequest, resolveAssistantChapter, searchAssistantContent, type AssistantChapter, type AssistantSource } from "@/lib/assistant/search";
import { buildAssistantMessages } from "@/lib/assistant/prompt";
import { AssistantProviderError, relayAssistantStream, requestAssistantCompletion } from "@/lib/assistant/provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CHAT_INPUT_SCHEMA = z.object({
  history: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(4_000),
  }).strict()).min(1).max(12),
  chapterId: z.string().trim().max(100).optional(),
}).strict();

export async function POST(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) return assistantJson({ error: "forbidden" }, 403);
  const member = await getAssistantMember();
  if (!member) return assistantJson({ error: "unauthorized" }, 401);
  if ((process.env.ASSISTANT_RATE_LIMIT_PEPPER?.trim().length ?? 0) < 16) {
    return assistantJson({ error: "unavailable" }, 503);
  }
  if (!await assistantRateLimit(member.userId)) return assistantJson({ error: "rate_limited" }, 429);
  const body = await readBoundedJson(request);
  if (body.ok === false) {
    const tooLarge = body.reason === "too_large";
    return assistantJson({ error: tooLarge ? "request_too_large" : "invalid_request" }, tooLarge ? 413 : 400);
  }
  const parsed = CHAT_INPUT_SCHEMA.safeParse(body.value);
  if (!parsed.success || parsed.data.history.at(-1)?.role !== "user") {
    return assistantJson({ error: "invalid_request" }, 400);
  }
  const question = parsed.data.history.at(-1)?.content ?? "";
  if (isWholeChapterDumpRequest(question)) return assistantJson({ error: "chapter_dump" }, 400);
  const cookieStore = await cookies();
  const credential = await readMemberCredential(cookieStore.get(ASSISTANT_KEY_COOKIE)?.value, member.userId);
  if (!credential) return assistantJson({ error: "not_connected" }, 401);
  let sources: AssistantSource[];
  let chapter: AssistantChapter | null;
  try {
    [sources, chapter] = await Promise.all([
      searchAssistantContent({ query: question, tier: member.tier, chapterId: parsed.data.chapterId }),
      resolveAssistantChapter(parsed.data.chapterId, member.tier),
    ]);
  } catch {
    return assistantJson({ error: "content_unavailable" }, 503);
  }
  const messages = buildAssistantMessages({
    history: parsed.data.history,
    sources,
    tier: member.tier,
    chapterTitle: chapter?.title,
  });
  let providerResponse: Response;
  const streamAbort = new AbortController();
  try {
    providerResponse = await requestAssistantCompletion({
      credential,
      messages,
      signal: AbortSignal.any([request.signal, streamAbort.signal]),
    });
  } catch (error) {
    if (error instanceof AssistantProviderError) {
      const codes = { missing_key: "not_connected", invalid_key: "key_revoked", no_credit: "no_credit", rate_limited: "provider_rate_limited", unavailable: "provider_unavailable" } as const;
      const response = assistantJson({ error: codes[error.code] }, error.status);
      if (error.code === "invalid_key") {
        response.cookies.set(ASSISTANT_KEY_COOKIE, "", {
          httpOnly: true,
          secure: true,
          sameSite: "lax",
          path: "/api/assistant",
          maxAge: 0,
        });
      }
      return response;
    }
    if (request.signal.aborted) return assistantJson({ error: "stopped" }, 499);
    return assistantJson({ error: "provider_unavailable" }, 503);
  }
  const signal = AbortSignal.any([request.signal, streamAbort.signal]);
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        controller.enqueue(assistantEvent("sources", sources.map(({ id, title, stage, href }) => ({ id, title, stage, href }))));
        const result = await relayAssistantStream(credential.provider, providerResponse, (text) => {
          controller.enqueue(assistantEvent("delta", { text }));
        }, signal);
        if (result.error) controller.enqueue(assistantEvent("error", { code: "stream_cut" }));
        else if (!signal.aborted) controller.enqueue(assistantEvent("done", {}));
      } catch {
        if (!signal.aborted) {
          try { controller.enqueue(assistantEvent("error", { code: "stream_cut" })); } catch { /* client closed */ }
        }
      } finally {
        try { controller.close(); } catch { /* client closed */ }
      }
    },
    cancel() {
      streamAbort.abort();
    },
  });
  return new Response(stream, {
    headers: {
      "Cache-Control": "no-store, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
