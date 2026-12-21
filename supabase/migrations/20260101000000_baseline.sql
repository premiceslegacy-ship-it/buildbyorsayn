-- Baseline schema owned by the application.
-- The hosted project already contains these objects; versioning them here makes
-- a fresh database replayable from supabase/migrations without hidden fixtures.

begin;

-- A late baseline must not replace an existing project's signup function,
-- trigger, policies or grants when older migration versions are included.
do $baseline$
begin
if to_regclass('public.profiles') is not null
   and to_regclass('public.progress') is not null
   and to_regprocedure('public.handle_new_user()') is not null then
  return;
end if;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  tier text default 'free',
  completed_blocks integer[] not null default '{}'::integer[]
);

alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists tier text default 'free';
alter table public.profiles add column if not exists completed_blocks integer[] not null default '{}'::integer[];

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant all on table public.profiles to service_role;

create table if not exists public.progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  module_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.progress add column if not exists module_id text;
alter table public.progress add column if not exists created_at timestamptz not null default now();
alter table public.progress add column if not exists updated_at timestamptz not null default now();

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, tier)
  values (new.id, nullif(pg_catalog.lower(pg_catalog.btrim(new.email)), ''), 'free')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
end;
$baseline$;

commit;
