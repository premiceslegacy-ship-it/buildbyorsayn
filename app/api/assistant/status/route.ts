import { cookies } from "next/headers";
import { assistantCredentialStorageReady, ASSISTANT_KEY_COOKIE, readMemberCredential } from "@/lib/assistant/security";
import { assistantCookieOptions, assistantJson } from "@/lib/assistant/http";
import { getAssistantMember } from "@/lib/assistant/member";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const member = await getAssistantMember();
  if (!member) return assistantJson({ authenticated: false, available: false, connected: false }, 401);
  const available = assistantCredentialStorageReady() && (process.env.ASSISTANT_RATE_LIMIT_PEPPER?.trim().length ?? 0) >= 16;
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(ASSISTANT_KEY_COOKIE)?.value;
  const credential = available ? await readMemberCredential(rawCookie, member.userId) : null;
  const response = assistantJson({ authenticated: true, available, connected: Boolean(credential), provider: credential?.provider ?? null, tier: member.tier });
  if (available && rawCookie && !credential) response.cookies.set(ASSISTANT_KEY_COOKIE, "", assistantCookieOptions({ maxAge: 0 }));
  return response;
}
