import { createClient } from "@/lib/supabase/server";
import { createMcpSupabaseAdmin } from "@/lib/mcp/supabaseAdmin";
import { hashRateLimitSubject, resolveRateLimitDecision } from "@/lib/mcp/security";
import { resolveMcpProfileTier, type McpTier } from "@/lib/mcpAccess";

export type AssistantMember = { userId: string; tier: McpTier };

export async function getAssistantMember(): Promise<AssistantMember | null> {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return null;
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("tier")
    .eq("id", user.id)
    .maybeSingle();
  const tier = resolveMcpProfileTier(profile, error);
  return tier ? { userId: user.id, tier } : null;
}

export type AssistantRateLimitClient = {
  rpc(name: string, values: { p_subject: string; p_max_per_window: number; p_window_seconds: number }): PromiseLike<{ data: unknown; error: unknown }>;
};

export async function evaluateAssistantRateLimit(
  userId: string,
  pepper: string,
  admin: AssistantRateLimitClient,
): Promise<boolean> {
  if (!userId || pepper.length < 16) return false;
  for (const budget of [
    { name: "minute", maximum: 12, seconds: 60 },
    { name: "hour", maximum: 120, seconds: 3_600 },
  ]) {
    const { data, error } = await admin.rpc("check_mcp_rate_limit", {
      p_subject: hashRateLimitSubject("assistant", `${budget.name}:${userId}`, pepper),
      p_max_per_window: budget.maximum,
      p_window_seconds: budget.seconds,
    });
    if (resolveRateLimitDecision(data, error) !== "allowed") return false;
  }
  return true;
}

export async function assistantRateLimit(userId: string): Promise<boolean> {
  const pepper = process.env.ASSISTANT_RATE_LIMIT_PEPPER?.trim() ?? "";
  if (pepper.length < 16) return false;
  return evaluateAssistantRateLimit(userId, pepper, createMcpSupabaseAdmin({ timeoutMs: 2_500 }));
}

export function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
