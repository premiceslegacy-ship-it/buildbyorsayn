import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function createClient() {
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookieOptions: { secure: typeof window !== "undefined" && window.location.protocol === "https:" } }
    );
  }

  return browserClient;
}

// Password sessions bypass the PKCE callback. Wait for the verified purchase
// before the first protected page, without turning a claim outage into a failed login.
export async function claimPurchasesAfterLogin() {
  try {
    const response = await fetch("/api/stripe/claim", {
      method: "POST",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) console.warn("stripe.claim.unavailable", response.status);
  } catch {
    console.warn("stripe.claim.unreachable");
  }
}
