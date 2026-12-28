-- Reduz privilégios de tabelas e funções ao mínimo usado pela aplicação.

revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
revoke insert, update, delete on all tables in schema public from anon;

revoke insert, update, delete on
  public.dog_walker_presence,
  public.dog_walker_requests,
  public.dog_walker_reviews,
  public.registration_reviews
from authenticated;

revoke insert, delete on
  public.profiles,
  public.veterinarian_listings,
  public.dog_walker_listings
from authenticated;

revoke update, delete on public.messages, public.daily_logs, public.booking_pets from authenticated;
revoke delete on public.bookings, public.reviews, public.profile_private, public.profile_documents from authenticated;
drop policy if exists profile_documents_delete_own on public.profile_documents;

revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;
grant execute on function private.has_booking_on_listing(uuid) to anon, authenticated;
grant execute on function private.shares_booking_with(uuid) to anon, authenticated;

do $$
declare
  fn regprocedure;
begin
  for fn in
    select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'private'::regnamespace and p.proconfig is null
  loop
    execute format('alter function %s set search_path = %L', fn, '');
  end loop;

  for fn in
    select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.prosecdef
  loop
    execute format('revoke all on function %s from public, anon, authenticated', fn);
    execute format('grant execute on function %s to authenticated, service_role', fn);
  end loop;
end $$;

grant execute on function public.all_listing_busy_ranges() to anon;
grant execute on function public.listing_busy_ranges(uuid) to anon;
revoke all on function public.rls_auto_enable() from authenticated;

alter default privileges in schema private revoke execute on functions from public;
