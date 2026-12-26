import { cookies } from "next/headers";
import { z } from "zod";
import { assistantCookieOptions, assistantJson, readBoundedJson } from "@/lib/assistant/http";
import { assistantRateLimit, getAssistantMember, hasSameOrigin } from "@/lib/assistant/member";
import {
  ASSISTANT_KEY_COOKIE,
  assistantCredentialStorageReady,
  ASSISTANT_MEMBER_KEY_TTL_SECONDS,
  ASSISTANT_PROVIDERS,
  isMemberCredentialKey,
  sealMemberCredential,
  type AssistantProvider,
} from "@/lib/assistant/security";
import { verifyMemberCredential } from "@/lib/assistant/provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KEY_INPUT_SCHEMA = z.object({
  provider: z.enum(ASSISTANT_PROVIDERS),
  key: z.string().trim().min(20).max(512),
}).strict();

export async function POST(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) return assistantJson({ error: "forbidden" }, 403);
  const member = await getAssistantMember();
  if (!member) return assistantJson({ error: "unauthorized" }, 401);
  if (!assistantCredentialStorageReady() || (process.env.ASSISTANT_RATE_LIMIT_PEPPER?.trim().length ?? 0) < 16) {
    return assistantJson({ error: "unavailable" }, 503);
  }
  if (!await assistantRateLimit(member.userId)) return assistantJson({ error: "rate_limited" }, 429);
  const body = await readBoundedJson(request);
  if (body.ok === false) return assistantJson({ error: body.reason === "too_large" ? "request_too_large" : "invalid_request" }, body.reason === "too_large" ? 413 : 400);
  const parsed = KEY_INPUT_SCHEMA.safeParse(body.value);
  if (!parsed.success) return assistantJson({ error: "invalid_request" }, 400);
  const provider: AssistantProvider = parsed.data.provider;
  const key = parsed.data.key;
  if (!isMemberCredentialKey(provider, key)) return assistantJson({ error: "invalid_key_format" }, 400);
  let verification;
  try {
    verification = await verifyMemberCredential(provider, key, request.signal);
  } catch {
    return assistantJson({ error: "unavailable" }, 503);
  }
  if (!verification.ok) {
    const code = verification.code === "rate_limited" ? "provider_rate_limited" : verification.code;
    const status = code === "invalid_key" ? 401 : code === "provider_rate_limited" ? 429 : 503;
    return assistantJson({ error: code }, status);
  }
  try {
    const sealed = await sealMemberCredential(member.userId, { provider, key });
    const response = assistantJson({ connected: true, provider });
    response.cookies.set(ASSISTANT_KEY_COOKIE, sealed, assistantCookieOptions({ maxAge: ASSISTANT_MEMBER_KEY_TTL_SECONDS }));
    return response;
  } catch {
    return assistantJson({ error: "unavailable" }, 503);
  }
}
