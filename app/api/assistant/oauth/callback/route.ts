import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getMcpIssuer } from "@/lib/mcp/config";
import { assistantCookieOptions, assistantJson } from "@/lib/assistant/http";
import { getAssistantMember } from "@/lib/assistant/member";
import {
  assistantCredentialStorageReady,
  ASSISTANT_KEY_COOKIE,
  ASSISTANT_OAUTH_COOKIE,
  constantTimeEqual,
  isAssistantOAuthState,
  ASSISTANT_MEMBER_KEY_TTL_SECONDS,
  isOpenRouterMemberKey,
  readOAuthState,
  sealMemberCredential,
} from "@/lib/assistant/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const PROVIDER_KEY_RESPONSE_SCHEMA = z.object({ key: z.string().max(512) }).passthrough();

async function readProviderJson(response: Response): Promise<unknown | null> {
  if (Number(response.headers.get("content-length")) > 16_384 || !response.body) return null;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 16_384) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
  } catch {
    return null;
  }
}

function callbackRedirect(result: "connected" | "error"): NextResponse {
  const url = new URL("/dashboard", getMcpIssuer());
  url.searchParams.set("assistant", result);
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.cookies.set(ASSISTANT_OAUTH_COOKIE, "", assistantCookieOptions({ maxAge: 0, path: "/api/assistant/oauth" }));
  return response;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get("code") ?? "";
  const state = url.searchParams.get("state") ?? "";
  const member = await getAssistantMember();
  const cookieStore = await cookies();
  const stateCookie = cookieStore.get(ASSISTANT_OAUTH_COOKIE)?.value;
  if (!member || !assistantCredentialStorageReady() || !code || code.length > 2_048 || !isAssistantOAuthState(state)) {
    return callbackRedirect("error");
  }
  const storedState = await readOAuthState(stateCookie, member.userId);
  if (!storedState || !constantTimeEqual(storedState.state, state)) return callbackRedirect("error");
  try {
    const response = await fetch("https://openrouter.ai/api/v1/auth/keys", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ code, code_verifier: storedState.verifier, code_challenge_method: "S256" }),
    });
    if (!response.ok) return callbackRedirect("error");
    const raw = await readProviderJson(response);
    const parsed = PROVIDER_KEY_RESPONSE_SCHEMA.safeParse(raw);
    if (!parsed.success || !isOpenRouterMemberKey(parsed.data.key)) return callbackRedirect("error");
    const sealed = await sealMemberCredential(member.userId, { provider: "openrouter", key: parsed.data.key });
    const result = callbackRedirect("connected");
    result.cookies.set(ASSISTANT_KEY_COOKIE, sealed, assistantCookieOptions({ maxAge: ASSISTANT_MEMBER_KEY_TTL_SECONDS }));
    return result;
  } catch {
    return callbackRedirect("error");
  }
}
