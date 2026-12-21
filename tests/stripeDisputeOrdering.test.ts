import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after } from "node:test";
import { localPostgres } from "./fixtures/postgresTransport";

const db = await localPostgres();
await db.exec(await readFile("supabase/migrations/20261024101000_stripe_purchase_ledger.sql", "utf8"));
const legacyUser = "66666666-6666-4666-8666-666666666666";
await db.query("insert into auth.users(id) values ($1)", [legacyUser]);
await recordPurchase(legacyUser, "cs_legacy", "pi_legacy");
await db.query("select public.revoke_stripe_purchase('pi_legacy', 'disputed', 'charge.dispute.created')");
await db.exec(await readFile("supabase/migrations/20261221120000_stripe_dispute_state.sql", "utf8"));
await db.exec("alter table auth.users add column if not exists email text, add column if not exists email_confirmed_at timestamptz;");

const users = {
  won: "11111111-1111-4111-8111-111111111111",
  lost: "22222222-2222-4222-8222-222222222222",
  refunded: "33333333-3333-4333-8333-333333333333",
};
for (const id of Object.values(users)) {
  await db.query("insert into auth.users(id) values ($1)", [id]);
}

after(async () => {
  await db.close();
});

async function rowsOf(sql: string, params: unknown[] = []): Promise<Array<Record<string, unknown>>> {
  return (await db.query(sql, params)).rows as Array<Record<string, unknown>>;
}

async function recordPurchase(userId: string, session: string, paymentIntent: string) {
  const result = await rowsOf(
    `select public.record_stripe_purchase($1, $2, $3::uuid, 'full', 'active', 49700, 'eur', 'buyer@example.test') as status`,
    [session, paymentIntent, userId],
  );
  assert.equal(result[0]?.status, "active");
}

async function ledgerStatus(userId: string, paymentIntent: string) {
  const profile = await rowsOf(
    "select tier from public.profiles where id = $1",
    [userId],
  );
  const ledger = await rowsOf(
    "select status from public.stripe_purchase_ledger where payment_intent_id = $1",
    [paymentIntent],
  );
  return { status: ledger[0]?.status, tier: profile[0]?.tier };
}

test("la reprise d'un ancien litige perdu empêche de réactiver l'achat sur une autre victoire", async () => {
  assert.deepEqual(await ledgerStatus(legacyUser, "pi_legacy"), { status: "disputed", tier: null });
  await db.query("select public.resolve_stripe_dispute_event('dp_previous','pi_legacy',true)");
  await db.query("select public.resolve_stripe_dispute_event('dp_pi_legacy','pi_legacy',false)");
  assert.deepEqual(await ledgerStatus(legacyUser, "pi_legacy"), { status: "disputed", tier: null });
});

test("un litige gagné reste actif quand charge.dispute.created est rejoué", async () => {
  const paymentIntent = "pi_dispute_won";
  await recordPurchase(users.won, "cs_dispute_won", paymentIntent);
  assert.equal((await rowsOf(
    "select public.record_stripe_dispute_opened($1, $2) as result",
    ["dp_dispute_won", paymentIntent],
  ))[0]?.result, "disputed");
  assert.deepEqual(await ledgerStatus(users.won, paymentIntent), { status: "disputed", tier: null });

  assert.equal((await rowsOf(
    "select public.resolve_stripe_dispute_event($1, $2, false) as result",
    ["dp_dispute_won", paymentIntent],
  ))[0]?.result, "active");
  assert.deepEqual(await ledgerStatus(users.won, paymentIntent), { status: "active", tier: "full" });

  assert.equal((await rowsOf(
    "select public.record_stripe_dispute_opened($1, $2) as result",
    ["dp_dispute_won", paymentIntent],
  ))[0]?.result, "active");
  assert.deepEqual(await ledgerStatus(users.won, paymentIntent), { status: "active", tier: "full" });
});

test("un litige perdu reste perdu quand les événements arrivent dans le désordre", async () => {
  const paymentIntent = "pi_dispute_lost";
  await recordPurchase(users.lost, "cs_dispute_lost", paymentIntent);
  await db.query("select public.record_stripe_dispute_opened($1, $2)", ["dp_dispute_lost", paymentIntent]);
  assert.equal((await rowsOf(
    "select public.resolve_stripe_dispute_event($1, $2, true) as result",
    ["dp_dispute_lost", paymentIntent],
  ))[0]?.result, "disputed");
  assert.deepEqual(await ledgerStatus(users.lost, paymentIntent), { status: "disputed", tier: null });

  assert.equal((await rowsOf(
    "select public.record_stripe_dispute_opened($1, $2) as result",
    ["dp_dispute_lost", paymentIntent],
  ))[0]?.result, "disputed");
  assert.equal((await rowsOf(
    "select public.resolve_stripe_dispute_event($1, $2, false) as result",
    ["dp_dispute_lost", paymentIntent],
  ))[0]?.result, "disputed");
  assert.deepEqual(await ledgerStatus(users.lost, paymentIntent), { status: "disputed", tier: null });
});

test("un remboursement reste terminal face aux événements de litige", async () => {
  const paymentIntent = "pi_dispute_refunded";
  await recordPurchase(users.refunded, "cs_dispute_refunded", paymentIntent);
  assert.deepEqual(await ledgerStatus(users.refunded, paymentIntent), { status: "active", tier: "full" });
  assert.equal((await rowsOf(
    "select public.revoke_stripe_purchase($1, 'refunded', 'charge.refunded') as result",
    [paymentIntent],
  ))[0]?.result, "refunded");

  assert.equal((await rowsOf(
    "select public.record_stripe_dispute_opened($1, $2) as result",
    ["dp_dispute_refunded", paymentIntent],
  ))[0]?.result, "refunded");
  assert.equal((await rowsOf(
    "select public.resolve_stripe_dispute_event($1, $2, false) as result",
    ["dp_dispute_refunded", paymentIntent],
  ))[0]?.result, "refunded");
  assert.deepEqual(await ledgerStatus(users.refunded, paymentIntent), { status: "refunded", tier: null });
});

test("un achat sans compte gagné reste réclamable et un litige perdu garde le paiement contesté", async () => {
  const pendingUser = "44444444-4444-4444-8444-444444444444";
  await db.query(
    "insert into auth.users(id,email,email_confirmed_at) values ($1,$2,now())",
    [pendingUser, "pending@example.test"],
  );
  assert.equal((await rowsOf(
    "select public.record_stripe_purchase($1,$2,null,'beginner','pending',9700,'eur','pending@example.test') as status",
    ["cs_pending_dispute", "pi_pending_dispute"],
  ))[0]?.status, "pending");
  await db.query("select public.record_stripe_dispute_opened($1,$2)", ["dp_pending", "pi_pending_dispute"]);
  assert.equal((await rowsOf(
    "select public.resolve_stripe_dispute_event($1,$2,false) as result",
    ["dp_pending", "pi_pending_dispute"],
  ))[0]?.result, "pending");
  assert.equal((await rowsOf(
    "select public.claim_stripe_purchase_for_verified_email($1::uuid,$2) as claimed",
    [pendingUser, "pending@example.test"],
  ))[0]?.claimed, 1);
  assert.deepEqual(await ledgerStatus(pendingUser, "pi_pending_dispute"), { status: "active", tier: "beginner" });

  const multiUser = "55555555-5555-4555-8555-555555555555";
  await db.query("insert into auth.users(id) values ($1)", [multiUser]);
  await recordPurchase(multiUser, "cs_multi_dispute", "pi_multi_dispute");
  await db.query("select public.record_stripe_dispute_opened($1,$2)", ["dp_multi_a", "pi_multi_dispute"]);
  assert.equal((await rowsOf(
    "select public.resolve_stripe_dispute_event($1,$2,false) as result",
    ["dp_multi_a", "pi_multi_dispute"],
  ))[0]?.result, "active");
  await db.query("select public.record_stripe_dispute_opened($1,$2)", ["dp_multi_b", "pi_multi_dispute"]);
  assert.equal((await rowsOf(
    "select public.resolve_stripe_dispute_event($1,$2,true) as result",
    ["dp_multi_b", "pi_multi_dispute"],
  ))[0]?.result, "disputed");
  assert.equal((await rowsOf(
    "select public.record_stripe_dispute_opened($1,$2) as result",
    ["dp_multi_a", "pi_multi_dispute"],
  ))[0]?.result, "disputed");
  assert.deepEqual(await ledgerStatus(multiUser, "pi_multi_dispute"), { status: "disputed", tier: null });
});
