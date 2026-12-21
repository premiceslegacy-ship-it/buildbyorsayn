begin;

-- One row per Stripe dispute. The first terminal transition wins, so a late
-- or replayed charge.dispute.created event cannot reopen a won or lost dispute.
create table if not exists public.stripe_dispute_states (
  dispute_id text primary key check (char_length(dispute_id) between 3 and 255),
  payment_intent_id text not null check (char_length(payment_intent_id) between 3 and 255),
  status text not null check (status in ('open', 'won', 'lost')),
  opened_at timestamptz not null default pg_catalog.now(),
  closed_at timestamptz,
  updated_at timestamptz not null default pg_catalog.now()
);

create index if not exists stripe_dispute_states_payment_intent_idx
  on public.stripe_dispute_states (payment_intent_id, status);

alter table public.stripe_dispute_states enable row level security;
alter table public.stripe_dispute_states force row level security;
revoke all on table public.stripe_dispute_states from public, anon, authenticated;
grant all on table public.stripe_dispute_states to service_role;

create or replace function public.record_stripe_dispute_opened(
  p_dispute_id text,
  p_payment_intent_id text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  derived_status text;
  lost_exists boolean;
  affected_user uuid;
  resulting_status text;
begin
  if p_dispute_id is null
    or char_length(p_dispute_id) not between 3 and 255
    or p_payment_intent_id is null
    or char_length(p_payment_intent_id) not between 3 and 255
  then
    raise exception 'invalid stripe dispute open';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_payment_intent_id, 0)
  );

  insert into public.stripe_dispute_states (dispute_id, payment_intent_id, status)
  values (p_dispute_id, p_payment_intent_id, 'open')
  on conflict (dispute_id) do nothing;

  select exists (
    select 1 from public.stripe_dispute_states
    where payment_intent_id = p_payment_intent_id and status = 'lost'
  ) into lost_exists;

  select case
    when lost_exists then 'disputed'
    when exists (
      select 1 from public.stripe_dispute_states
      where payment_intent_id = p_payment_intent_id and status = 'open'
    ) then 'disputed'
    when exists (
      select 1 from public.stripe_dispute_states
      where payment_intent_id = p_payment_intent_id and status = 'won'
    ) then 'active'
    else null
  end into derived_status;

  update public.stripe_purchase_ledger
  set status = case
        when status in ('refunded', 'revoked') then status
        when derived_status = 'active' then
          case when user_id is null then 'pending' else 'active' end
        when derived_status = 'disputed' then 'disputed'
        else status
      end,
      revoked_at = case
        when status in ('refunded', 'revoked') then revoked_at
        when derived_status = 'active' then null
        when derived_status = 'disputed' then coalesce(revoked_at, pg_catalog.now())
        else revoked_at
      end,
      revoke_reason = case
        when status in ('refunded', 'revoked') then revoke_reason
        when derived_status = 'active' then null
        when derived_status = 'disputed' then coalesce(
          revoke_reason,
          case when lost_exists then 'dispute_lost' else 'charge.dispute.created' end
        )
        else revoke_reason
      end,
      updated_at = pg_catalog.now()
  where payment_intent_id = p_payment_intent_id
  returning user_id, status into affected_user, resulting_status;

  if not found then
    if exists (
      select 1 from public.stripe_checkout_terminal_events
      where payment_intent_id = p_payment_intent_id
    ) then return 'terminal'; end if;
    return 'not_found';
  end if;

  if affected_user is not null then
    perform public.recalculate_stripe_entitlement(affected_user);
  end if;
  return resulting_status;
end;
$$;

revoke all on function public.record_stripe_dispute_opened(text, text)
  from public, anon, authenticated;
grant execute on function public.record_stripe_dispute_opened(text, text)
  to service_role;

create or replace function public.resolve_stripe_dispute_event(
  p_dispute_id text,
  p_payment_intent_id text,
  p_lost boolean
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  derived_status text;
  lost_exists boolean;
  affected_user uuid;
  resulting_status text;
begin
  if p_dispute_id is null
    or char_length(p_dispute_id) not between 3 and 255
    or p_payment_intent_id is null
    or char_length(p_payment_intent_id) not between 3 and 255
    or p_lost is null
  then
    raise exception 'invalid stripe dispute resolution';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_payment_intent_id, 0)
  );

  insert into public.stripe_dispute_states (
    dispute_id, payment_intent_id, status, closed_at, updated_at
  ) values (
    p_dispute_id,
    p_payment_intent_id,
    case when p_lost then 'lost' else 'won' end,
    pg_catalog.now(),
    pg_catalog.now()
  )
  on conflict (dispute_id) do update
  set status = case
        when public.stripe_dispute_states.status = 'open' then excluded.status
        else public.stripe_dispute_states.status
      end,
      payment_intent_id = public.stripe_dispute_states.payment_intent_id,
      closed_at = case
        when public.stripe_dispute_states.status = 'open'
          then coalesce(public.stripe_dispute_states.closed_at, pg_catalog.now())
        else public.stripe_dispute_states.closed_at
      end,
      updated_at = pg_catalog.now();

  select exists (
    select 1 from public.stripe_dispute_states
    where payment_intent_id = p_payment_intent_id and status = 'lost'
  ) into lost_exists;

  select case
    when lost_exists then 'disputed'
    when exists (
      select 1 from public.stripe_dispute_states
      where payment_intent_id = p_payment_intent_id and status = 'open'
    ) then 'disputed'
    when exists (
      select 1 from public.stripe_dispute_states
      where payment_intent_id = p_payment_intent_id and status = 'won'
    ) then 'active'
    else null
  end into derived_status;

  update public.stripe_purchase_ledger
  set status = case
        when status in ('refunded', 'revoked') then status
        when derived_status = 'active' then
          case when user_id is null then 'pending' else 'active' end
        when derived_status = 'disputed' then 'disputed'
        else status
      end,
      revoked_at = case
        when status in ('refunded', 'revoked') then revoked_at
        when derived_status = 'active' then null
        when derived_status = 'disputed' then coalesce(revoked_at, pg_catalog.now())
        else revoked_at
      end,
      revoke_reason = case
        when status in ('refunded', 'revoked') then revoke_reason
        when derived_status = 'active' then null
        when derived_status = 'disputed' then coalesce(
          revoke_reason,
          case when lost_exists then 'dispute_lost' else 'charge.dispute.created' end
        )
        else revoke_reason
      end,
      updated_at = pg_catalog.now()
  where payment_intent_id = p_payment_intent_id
  returning user_id, status into affected_user, resulting_status;

  if not found then
    if exists (
      select 1 from public.stripe_checkout_terminal_events
      where payment_intent_id = p_payment_intent_id
    ) then return 'terminal'; end if;
    return 'not_found';
  end if;

  if affected_user is not null then
    perform public.recalculate_stripe_entitlement(affected_user);
  end if;
  return resulting_status;
end;
$$;

revoke all on function public.resolve_stripe_dispute_event(text, text, boolean)
  from public, anon, authenticated;
grant execute on function public.resolve_stripe_dispute_event(text, text, boolean)
  to service_role;

commit;
