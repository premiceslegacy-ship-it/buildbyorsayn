import assert from "node:assert/strict";
import test, { mock } from "node:test";

let adminCalls = 0;
let claimCalls = 0;

mock.module("@supabase/ssr", {
  namedExports: {
    createServerClient: () => ({
      auth: {
        getUser: async () => ({
          data: {
            user: {
              id: "11111111-1111-4111-8111-111111111111",
              email: "buyer@example.test",
              email_confirmed_at: "2026-12-21T00:00:00.000Z",
            },
          },
        }),
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: { tier: "full" }, error: null }),
          }),
        }),
      }),
    }),
  },
});

mock.module("@/lib/supabase/admin", {
  namedExports: {
    createAdminSupabase: () => {
      adminCalls += 1;
      return {};
    },
  },
});

mock.module("@/lib/stripeClaim", {
  namedExports: {
    claimVerifiedStripePurchases: async () => {
      claimCalls += 1;
      return { decision: "allowed", claimed: 0 };
    },
  },
});

process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:1";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "local-anon-key";

const { NextRequest } = await import("next/server");
const { proxy } = await import("../../proxy");

test("une navigation protégée ordinaire ne déclenche aucun appel Stripe", async () => {
  const response = await proxy(new NextRequest("http://localhost/dashboard"));
  assert.equal(response.status, 200);
  assert.equal(adminCalls, 0);
  assert.equal(claimCalls, 0);
});
