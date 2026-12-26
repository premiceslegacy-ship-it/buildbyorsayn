import { NextResponse } from "next/server";
import { assistantCookieOptions, assistantJson } from "@/lib/assistant/http";
import { getAssistantMember, hasSameOrigin } from "@/lib/assistant/member";
import { ASSISTANT_KEY_COOKIE } from "@/lib/assistant/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  if (!hasSameOrigin(request)) return assistantJson({ error: "forbidden" }, 403);
  if (!await getAssistantMember()) return assistantJson({ error: "unauthorized" }, 401);
  const response = NextResponse.json({ disconnected: true }, {
    headers: { "Cache-Control": "no-store, max-age=0", Pragma: "no-cache" },
  });
  response.cookies.set(ASSISTANT_KEY_COOKIE, "", assistantCookieOptions({ maxAge: 0 }));
  return response;
}
