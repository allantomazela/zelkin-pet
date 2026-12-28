-- Encerra buscas de passeio atrasadas mesmo se o tutor fechar a página.

create extension if not exists pg_cron with schema pg_catalog;

grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

create index if not exists dog_walker_requests_pending_expiry_idx
  on public.dog_walker_requests (expires_at)
  where status = 'pending';

create or replace function private.sweep_pending_dog_walk_requests()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  pending_request uuid;
begin
  for pending_request in
    select id
    from public.dog_walker_requests
    where status = 'pending'
      and (
        expires_at <= now()
        or created_at + interval '45 seconds' <= now()
      )
    for update skip locked
  loop
    perform private.advance_pending_dog_walk_request(pending_request);
  end loop;
end;
$$;

revoke all on function private.sweep_pending_dog_walk_requests() from public;

select cron.schedule(
  'sweep-pending-dog-walk-requests',
  '10 seconds',
  $$select private.sweep_pending_dog_walk_requests()$$
);

select cron.schedule(
  'cleanup-dog-walk-cron-history',
  '15 3 * * *',
  $$
    delete from cron.job_run_details
    where jobid in (
      select jobid
      from cron.job
      where jobname in (
        'sweep-pending-dog-walk-requests',
        'cleanup-dog-walk-cron-history'
      )
    )
    and end_time < now() - interval '7 days'
  $$
);
