alter table public.profile_private
  drop constraint if exists profile_private_walker_sizes_check;

alter table public.profile_private
  add constraint profile_private_walker_sizes_check
    check (walker_accepted_sizes <@ array['Pequeno', 'Médio', 'Grande']::text[]);

alter table public.dog_walker_listings
  drop constraint if exists dog_walker_listings_sizes_check;

alter table public.dog_walker_listings
  add constraint dog_walker_listings_sizes_check
    check (accepted_sizes <@ array['Pequeno', 'Médio', 'Grande']::text[]);
