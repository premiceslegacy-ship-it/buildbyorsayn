import { NextResponse } from "next/server";
import { getMcpIssuer } from "@/lib/mcp/config";
import { assistantCredentialStorageReady, ASSISTANT_OAUTH_COOKIE, makeAssistantPkce, sealOAuthState } from "@/lib/assistant/security";
import { assistantCookieOptions, assistantJson, readBoundedJson } from "@/lib/assistant/http";
import { assistantRateLimit, getAssistantMember, hasSameOrigin } from "@/lib/assistant/member";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) return assistantJson({ error: "forbidden" }, 403);
  const body = await readBoundedJson(request);
  if (body.ok === false) return assistantJson({ error: body.reason === "too_large" ? "request_too_large" : "invalid_request" }, body.reason === "too_large" ? 413 : 400);
  if (!body.value || typeof body.value !== "object" || Array.isArray(body.value) || Object.keys(body.value).length > 0) {
    return assistantJson({ error: "invalid_request" }, 400);
  }
  const member = await getAssistantMember();
  if (!member) return assistantJson({ error: "unauthorized" }, 401);
  if (!assistantCredentialStorageReady() || (process.env.ASSISTANT_RATE_LIMIT_PEPPER?.trim().length ?? 0) < 16) {
    return assistantJson({ error: "unavailable" }, 503);
  }
  if (!await assistantRateLimit(member.userId)) return assistantJson({ error: "rate_limited" }, 429);
  try {
    const pkce = await makeAssistantPkce();
    const sealed = await sealOAuthState({ userId: member.userId, state: pkce.state, verifier: pkce.verifier });
    const callbackUrl = new URL("/api/assistant/oauth/callback", getMcpIssuer()).toString();
    const authorize = new URL("https://openrouter.ai/auth");
    authorize.searchParams.set("callback_url", callbackUrl);
    authorize.searchParams.set("code_challenge", pkce.challenge);
    authorize.searchParams.set("code_challenge_method", "S256");
    authorize.searchParams.set("key_label", "BUILD");
    authorize.searchParams.set("state", pkce.state);
    authorize.searchParams.set("limit", "5");
    authorize.searchParams.set("expiration", "30-days");
    const response = NextResponse.json({ authorizationUrl: authorize.toString() }, {
      headers: { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache" },
    });
    response.cookies.set(ASSISTANT_OAUTH_COOKIE, sealed, assistantCookieOptions({
      maxAge: 600,
      path: "/api/assistant/oauth",
    }));
    return response;
  } catch {
    return assistantJson({ error: "unavailable" }, 503);
  }
}
