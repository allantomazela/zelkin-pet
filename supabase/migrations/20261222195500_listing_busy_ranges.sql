create or replace function public.all_listing_busy_ranges()
returns table (listing_id uuid, check_in date, check_out date)
language sql
stable
security definer
set search_path = public
as $$
  select b.listing_id, b.check_in, b.check_out
  from public.bookings b
  where b.status in ('pending', 'confirmed', 'in_progress');
$$;

revoke all on function public.all_listing_busy_ranges() from public;
grant execute on function public.all_listing_busy_ranges() to anon, authenticated;
