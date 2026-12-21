/// <reference lib="es2024.promise" />
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after, beforeEach } from "node:test";
import { localPostgres, postgresFetch } from "./fixtures/postgresTransport";

// Install Next's server-only marker hook before loading the server implementation.
import "./fixtures/serverOnlyStub.mjs";
// Module loading intentionally follows the server-only hook.
const { cleanupMuxAsset, cleanupPendingMuxAssets } = await import("../lib/mux/assetCleanup.server");
const db = await localPostgres();
await db.exec("create table public.video_lessons(id uuid primary key)");
const migration = await readFile("supabase/migrations/20261024110000_block_video_lessons.sql", "utf8");
// Apply the real cleanup DDL, excluding the unrelated video cutover/storage RPCs.
const start = migration.indexOf("create table if not exists public.video_asset_cleanup");
const end = migration.indexOf("do $$", start);
assert.ok(start >= 0 && end > start);
await db.exec(migration.slice(start, end));
await db.exec(await readFile("supabase/migrations/20261221121000_mux_cleanup_scheduling.sql", "utf8"));
const transport = postgresFetch(db);
const previousFetch = globalThis.fetch;
const env = { NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:35439", SUPABASE_SERVICE_ROLE_KEY: "synthetic-local-key", MUX_TOKEN_ID: "synthetic-token-id", MUX_TOKEN_SECRET: "synthetic-token-secret" };
const previousEnv = Object.fromEntries(Object.keys(env).map((key) => [key, process.env[key]]));
Object.assign(process.env, env);
const id = "11111111-1111-4111-8111-111111111111";
const video = "22222222-2222-4222-8222-222222222222";
let deletes = 0;
let deletedAssets: string[] = [];
let failDeleteFor: string | null = null;
let onDelete: (() => Promise<void>) | undefined;
let interceptRead: ((response: Response) => Promise<void>) | undefined;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (url.origin === "https://api.mux.com") {
    assert.equal(init?.method, "DELETE");
    const assetId = url.pathname.split("/").at(-1) ?? "";
    deletedAssets.push(assetId);
    if (assetId === failDeleteFor) return new Response("provider rejected", { status: 500 });
    deletes += 1;
    await onDelete?.();
    return new Response(null, { status: 204 });
  }
  const response = await transport(input, init);
  if ((!init?.method || init.method === "GET") && url.pathname.endsWith("/video_asset_cleanup")) await interceptRead?.(response);
  return response;
};
beforeEach(async () => {
  deletes = 0; deletedAssets = []; failDeleteFor = null; onDelete = undefined; interceptRead = undefined;
  await db.exec("truncate public.video_lessons cascade");
  await db.query("insert into public.video_lessons values ($1)", [video]);
  await db.query("insert into public.video_asset_cleanup(id,mux_asset_id,video_id) values ($1,'synthetic-asset',$2)", [id, video]);
});
after(async () => {
  globalThis.fetch = previousFetch;
  for (const [key, value] of Object.entries(previousEnv)) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  }
  await db.close();
});

test("two workers reading one pending row produce a single provider delete", async () => {
  const reads = Promise.withResolvers<void>();
  let arrived = 0;
  interceptRead = async () => { if (++arrived === 2) reads.resolve(); await reads.promise; };
  const results = await Promise.all([cleanupMuxAsset("synthetic-asset"), cleanupMuxAsset("synthetic-asset")]);
  assert.equal(deletes, 1);
  assert.deepEqual(results.sort(), [false, true]);
  assert.deepEqual((await db.query("select status,attempts from public.video_asset_cleanup")).rows, [{ status: "completed", attempts: 1 }]);
});

test("an active lease refuses another delete, while a stale lease is reclaimable", async () => {
  await db.query("update public.video_asset_cleanup set status='processing', attempts=1");
  assert.equal(await cleanupMuxAsset("synthetic-asset"), false);
  assert.equal(deletes, 0);
  await db.query("update public.video_asset_cleanup set updated_at=now()-interval '11 minutes'");
  assert.equal(await cleanupMuxAsset("synthetic-asset"), true);
  assert.equal(deletes, 1);
  assert.deepEqual((await db.query("select status,attempts from public.video_asset_cleanup")).rows, [{ status: "completed", attempts: 2 }]);
});

test("a worker that loses its claim cannot overwrite the new owner's queue state", async () => {
  onDelete = async () => {
    await db.query("update public.video_asset_cleanup set attempts=attempts+1,updated_at=now()+interval '1 second'");
  };
  assert.equal(await cleanupMuxAsset("synthetic-asset"), false);
  assert.deepEqual((await db.query("select status,attempts from public.video_asset_cleanup")).rows, [{ status: "processing", attempts: 2 }]);
});

test("les échecs en backoff ne bloquent plus indéfiniment une nouvelle tâche", async () => {
  await db.exec("truncate public.video_lessons cascade");
  await db.query("insert into public.video_lessons values ($1)", [video]);
  const ids = Array.from({ length: 20 }, (_, index) => `00000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`);
  for (const [index, rowId] of ids.entries()) {
    await db.query(
      "insert into public.video_asset_cleanup(id,mux_asset_id,video_id,status,attempts,next_attempt_at) values ($1,$2,$3,'failed',1,now()+interval '1 hour')",
      [rowId, `failed-${index}`, video],
    );
  }
  const pendingId = "33333333-3333-4333-8333-333333333333";
  await db.query(
    "insert into public.video_asset_cleanup(id,mux_asset_id,video_id,status,attempts) values ($1,'pending-new',$2,'pending',0)",
    [pendingId, video],
  );
  const result = await cleanupPendingMuxAssets();
  assert.equal(result.scanned, 1);
  assert.equal(result.completed, 1);
  assert.equal(result.failed, 0);
  assert.equal(result.degraded, false);
  assert.deepEqual(deletedAssets, ["pending-new"]);
  assert.deepEqual(
    (await db.query("select status from public.video_asset_cleanup where id=$1", [pendingId])).rows,
    [{ status: "completed" }],
  );
});

test("un échec Mux est signalé dégradé et replanifié au lieu d'un faux succès", async () => {
  failDeleteFor = "synthetic-asset";
  const result = await cleanupPendingMuxAssets();
  assert.equal(result.scanned, 1);
  assert.equal(result.failed, 1);
  assert.equal(result.degraded, true);
  const rows = (await db.query("select status, next_attempt_at > now() as deferred from public.video_asset_cleanup")).rows;
  assert.deepEqual(rows, [{ status: "failed", deferred: true }]);
});

test("une file existante conserve le délai de quarantaine dès la migration", async () => {
  await db.exec(`
    alter table public.video_asset_cleanup drop column next_attempt_at;
    update public.video_asset_cleanup set status='failed', attempts=8, updated_at=now()-interval '2 hours';
  `);
  await db.exec(await readFile("supabase/migrations/20261221121000_mux_cleanup_scheduling.sql", "utf8"));
  assert.equal((await cleanupPendingMuxAssets()).scanned, 0);
  assert.equal(deletes, 0);
  assert.deepEqual((await db.query("select next_attempt_at = updated_at + interval '24 hours' as quarantined from public.video_asset_cleanup")).rows, [{ quarantined: true }]);
});

test("la réservation du scanner vérifie encore l'échéance atomiquement", async () => {
  await db.query(
    "update public.video_asset_cleanup set status='failed', attempts=8, next_attempt_at=now()+interval '24 hours'",
  );
  assert.equal(await cleanupMuxAsset("synthetic-asset", undefined, { requireDue: true }), false);
  assert.equal(deletes, 0);
  assert.deepEqual(
    (await db.query("select status, attempts from public.video_asset_cleanup")).rows,
    [{ status: "failed", attempts: 8 }],
  );
  await db.query("update public.video_asset_cleanup set next_attempt_at=now()");
  assert.equal(await cleanupMuxAsset("synthetic-asset", undefined, { requireDue: true }), true);
  assert.equal(deletes, 1);
});
