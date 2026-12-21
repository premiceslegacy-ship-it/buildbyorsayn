begin;

alter table public.video_asset_cleanup
  add column if not exists next_attempt_at timestamptz;

update public.video_asset_cleanup
set next_attempt_at = case
  when status = 'processing' then updated_at + interval '10 minutes'
  when status = 'failed' and attempts >= 8 then updated_at + interval '24 hours'
  when status = 'failed' then updated_at + least(
    interval '1 hour',
    interval '1 minute' * power(2, least(attempts, 6))
  )
  else pg_catalog.now()
end
where next_attempt_at is null;

alter table public.video_asset_cleanup
  alter column next_attempt_at set default pg_catalog.now(),
  alter column next_attempt_at set not null;

create index if not exists video_asset_cleanup_eligible_idx
  on public.video_asset_cleanup (next_attempt_at, created_at)
  where status in ('pending', 'failed', 'processing');

commit;
