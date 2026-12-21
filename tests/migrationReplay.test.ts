import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

// PGlite does not bundle pgvector. The replay keeps every migration file and
// replaces only the unavailable vector type/operator/opclass with array
// equivalents so the complete ordering, constraints and RLS policies execute.
function adaptMigration(sql: string) {
  return sql
    .replaceAll("create extension if not exists vector with schema extensions;", "")
    .replaceAll("extensions.vector(768)", "extensions.vector")
    .replaceAll("using hnsw (embedding extensions.vector_cosine_ops)", "using btree (embedding)");
}

async function freshDatabase() {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    create schema auth;
    create schema extensions;
    create domain extensions.vector as real[];
    create function extensions.vector_cosine_distance(extensions.vector, extensions.vector)
      returns double precision language sql immutable as $$ select 0::double precision $$;
    create operator extensions.<=> (
      leftarg = extensions.vector,
      rightarg = extensions.vector,
      function = extensions.vector_cosine_distance
    );
    create table auth.users (
      id uuid primary key,
      email text,
      email_confirmed_at timestamptz,
      created_at timestamptz default now(),
      last_sign_in_at timestamptz,
      raw_app_meta_data jsonb default '{}'::jsonb,
      raw_user_meta_data jsonb default '{}'::jsonb
    );
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated, service_role;
    grant usage on schema public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to service_role;
    alter default privileges in schema public grant all on functions to service_role;
  `);
  const files = readdirSync("supabase/migrations").filter((name) => name.endsWith(".sql")).sort();
  for (const file of files) {
    await db.exec(adaptMigration(readFileSync(`supabase/migrations/${file}`, "utf8")));
  }
  return db;
}

test("toutes les migrations se rejouent sur une base vierge", async () => {
  const db = await freshDatabase();
  try {
    const profiles = await db.query("select count(*)::int as count from public.profiles");
    assert.equal((profiles.rows[0] as { count?: number } | undefined)?.count, 0);
    const tables = await db.query(`
      select count(*)::int as count
      from pg_class
      where relnamespace = 'public'::regnamespace
        and relkind = 'r'
        and relname in ('profiles', 'progress', 'lesson_progress', 'stripe_purchase_ledger')
    `);
    assert.equal((tables.rows[0] as { count?: number } | undefined)?.count, 4);
    // Applying a late baseline to an already provisioned database must leave
    // its actual registration behavior intact.
    await db.exec(`
      create or replace function public.handle_new_user() returns trigger
      language plpgsql as $$ begin
        insert into public.profiles (id, tier) values (new.id, 'preview');
        return new;
      end $$;
    `);
    await db.exec(readFileSync("supabase/migrations/20260101000000_baseline.sql", "utf8"));
    await db.exec("insert into auth.users(id) values ('11111111-1111-4111-8111-111111111111')");
    assert.deepEqual((await db.query("select tier from public.profiles")).rows, [{ tier: "preview" }]);
  } finally {
    await db.close();
  }
});

test("les accès croisés entre utilisateurs respectent les politiques RLS", async () => {
  const db = await freshDatabase();
  const userA = "11111111-1111-4111-8111-111111111111";
  const userB = "22222222-2222-4222-8222-222222222222";
  try {
    await db.exec(`
      insert into auth.users (id, email) values
        ('${userA}', 'a@example.test'),
        ('${userB}', 'b@example.test');
      insert into public.progress (user_id, item_id) values
        ('${userA}', 'item-a'),
        ('${userB}', 'item-b');
    `);

    for (const [userId, visibleItem, otherItem] of [
      [userA, "item-a", "item-b"],
      [userB, "item-b", "item-a"],
    ] as const) {
      const result = await db.transaction(async (tx) => {
        await tx.exec(`set local role authenticated; set local "request.jwt.claim.sub" = '${userId}';`);
        const progress = await tx.query("select item_id from public.progress order by item_id");
        const profiles = await tx.query("select id from public.profiles order by id");
        return {
          progress: progress.rows.map((row) => (row as { item_id?: string }).item_id),
          profiles: profiles.rows.map((row) => (row as { id?: string }).id),
        };
      });
      assert.deepEqual(result.progress, [visibleItem], `progress visible for ${userId}`);
      assert.ok(!result.progress.includes(otherItem));
      assert.deepEqual(result.profiles, [userId], `profile visible for ${userId}`);
    }
  } finally {
    await db.close();
  }
});
