-- Zelkin Pet: schema inicial, RLS, storage e realtime.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text not null default '',
  bio text not null default '',
  phone text not null default '',
  can_host boolean not null default false,
  is_admin boolean not null default false,
  is_host_verified boolean not null default false,
  is_super_host boolean not null default false,
  rating numeric(3, 2),
  reviews_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  species text not null check (species in ('cachorro', 'gato', 'outro')),
  breed text not null default '',
  size text not null check (size in ('Pequeno', 'Médio', 'Grande')),
  age text not null default '',
  gender text not null check (gender in ('Macho', 'Fêmea')),
  is_neutered boolean not null default false,
  is_vaccinated boolean not null default false,
  vaccine_card_url text,
  vet_clinic text not null default '',
  behavior_tags text[] not null default '{}',
  energy_level text not null check (energy_level in ('Baixo', 'Médio', 'Alto')),
  special_needs text,
  fears_and_triggers text,
  emergency_contact_name text not null default '',
  emergency_contact_phone text not null default '',
  emergency_contact_relationship text not null default '',
  photo_url text not null default '',
  rating numeric(3, 2),
  reviews_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  space_type text not null check (
    space_type in (
      'Hospedagem domiciliar',
      'Daycare (creche diurna)',
      'Casa inteira pet-friendly'
    )
  ),
  city text not null,
  state text not null,
  neighborhood text not null default '',
  street text,
  price_per_night numeric(10, 2) not null check (price_per_night >= 0),
  cleaning_fee numeric(10, 2) not null default 0 check (cleaning_fee >= 0),
  service_fee_percent numeric(5, 2) not null default 12 check (service_fee_percent >= 0),
  security_deposit numeric(10, 2) not null default 0 check (security_deposit >= 0),
  photos text[] not null default '{}',
  amenities text[] not null default '{}',
  max_pets integer not null default 1 check (max_pets > 0),
  allowed_sizes text[] not null default '{Pequeno,Médio,Grande}',
  accepts_females_in_heat boolean not null default false,
  accepts_non_neutered boolean not null default false,
  accepts_puppies boolean not null default true,
  fence_height_meters numeric(4, 2) not null default 0,
  has_window_nets boolean not null default false,
  no_toxic_plants boolean not null default false,
  cancellation_policy text not null check (
    cancellation_policy in ('Flexível', 'Moderada', 'Rigorosa')
  ),
  rating numeric(3, 2) not null default 0,
  reviews_count integer not null default 0,
  is_instant_book boolean not null default false,
  status text not null default 'active' check (status in ('active', 'paused')),
  features text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.listing_blocked_dates (
  listing_id uuid not null references public.listings (id) on delete cascade,
  blocked_date date not null,
  primary key (listing_id, blocked_date)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete restrict,
  tutor_id uuid not null references public.profiles (id) on delete restrict,
  check_in date not null,
  check_out date not null,
  nights integer not null check (nights > 0),
  pets_count integer not null check (pets_count > 0),
  price_per_night numeric(10, 2) not null,
  base_total numeric(10, 2) not null,
  pet_extra_fee numeric(10, 2) not null default 0,
  cleaning_fee numeric(10, 2) not null default 0,
  service_fee numeric(10, 2) not null default 0,
  security_deposit numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null,
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')
  ),
  cancellation_policy text not null,
  health_instructions text,
  rejection_reason text,
  check_in_completed boolean not null default false,
  check_in_photo_url text,
  check_in_notes text,
  check_in_completed_at timestamptz,
  check_out_completed boolean not null default false,
  deposit_released boolean not null default false,
  check_out_notes text,
  check_out_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (check_out > check_in)
);

create table public.booking_pets (
  booking_id uuid not null references public.bookings (id) on delete cascade,
  pet_id uuid not null references public.pets (id) on delete restrict,
  primary key (booking_id, pet_id)
);

create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  host_id uuid not null references public.profiles (id) on delete restrict,
  log_date date not null,
  photo_url text not null default '',
  notes text not null default '',
  mood text not null check (mood in ('feliz', 'satisfeito', 'neutro', 'cansado')),
  feeding text not null default '',
  medication text,
  walks text,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete restrict,
  body text not null,
  daily_log_id uuid references public.daily_logs (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  tutor_id uuid not null references public.profiles (id) on delete restrict,
  host_id uuid not null references public.profiles (id) on delete restrict,
  tutor_care integer check (tutor_care between 1 and 5),
  tutor_cleanliness integer check (tutor_cleanliness between 1 and 5),
  tutor_communication integer check (tutor_communication between 1 and 5),
  tutor_safety integer check (tutor_safety between 1 and 5),
  tutor_average numeric(3, 2),
  tutor_comment text,
  tutor_submitted_at timestamptz,
  host_pet_behavior integer check (host_pet_behavior between 1 and 5),
  host_medical_accuracy integer check (host_medical_accuracy between 1 and 5),
  host_punctuality integer check (host_punctuality between 1 and 5),
  host_average numeric(3, 2),
  host_comment text,
  host_submitted_at timestamptz,
  is_revealed boolean not null default false,
  revealed_at timestamptz,
  created_at timestamptz not null default now()
);

create index pets_owner_id_idx on public.pets (owner_id);
create index listings_host_id_idx on public.listings (host_id);
create index listings_status_city_idx on public.listings (status, city);
create index bookings_listing_id_idx on public.bookings (listing_id);
create index bookings_tutor_id_idx on public.bookings (tutor_id);
create index bookings_status_idx on public.bookings (status);
create index booking_pets_pet_id_idx on public.booking_pets (pet_id);
create index daily_logs_booking_id_idx on public.daily_logs (booking_id);
create index messages_booking_id_created_at_idx on public.messages (booking_id, created_at);
create index reviews_listing_id_idx on public.reviews (listing_id);
create index reviews_tutor_id_idx on public.reviews (tutor_id);
create index reviews_host_id_idx on public.reviews (host_id);

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create trigger pets_set_updated_at
before update on public.pets
for each row execute function private.set_updated_at();

create trigger listings_set_updated_at
before update on public.listings
for each row execute function private.set_updated_at();

create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function private.set_updated_at();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'tutor'), '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

create or replace function private.protect_profile_flags()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not private.is_admin() then
    new.is_admin := old.is_admin;
    new.is_host_verified := old.is_host_verified;
    new.is_super_host := old.is_super_host;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_flags
before update on public.profiles
for each row execute function private.protect_profile_flags();

create or replace function private.reveal_review_if_complete()
returns trigger
language plpgsql
as $$
begin
  if new.tutor_submitted_at is not null and new.host_submitted_at is not null then
    new.is_revealed := true;
    new.revealed_at := coalesce(new.revealed_at, now());
  end if;
  return new;
end;
$$;

create trigger reviews_reveal_when_complete
before insert or update on public.reviews
for each row execute function private.reveal_review_if_complete();

alter table public.profiles enable row level security;
alter table public.pets enable row level security;
alter table public.listings enable row level security;
alter table public.listing_blocked_dates enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_pets enable row level security;
alter table public.daily_logs enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.listings, public.listing_blocked_dates, public.reviews to anon, authenticated;
grant select, insert, update, delete on public.pets, public.listings, public.listing_blocked_dates to authenticated;
grant select, insert, update on public.bookings, public.booking_pets, public.daily_logs, public.messages, public.reviews to authenticated;
grant update on public.profiles to authenticated;
grant insert on public.profiles to authenticated;

create policy profiles_select_visible
on public.profiles for select
to anon, authenticated
using (
  can_host = true
  or id = (select auth.uid())
  or private.is_admin()
  or exists (
    select 1
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    where (b.tutor_id = profiles.id and l.host_id = (select auth.uid()))
       or (l.host_id = profiles.id and b.tutor_id = (select auth.uid()))
  )
);

create or replace function public.listing_busy_ranges(p_listing_id uuid)
returns table (check_in date, check_out date)
language sql
stable
security definer
set search_path = public
as $$
  select b.check_in, b.check_out
  from public.bookings b
  where b.listing_id = p_listing_id
    and b.status in ('pending', 'confirmed', 'in_progress');
$$;

revoke all on function public.listing_busy_ranges(uuid) from public;
grant execute on function public.listing_busy_ranges(uuid) to anon, authenticated;

create policy profiles_update_own
on public.profiles for update
to authenticated
using (id = (select auth.uid()) or private.is_admin())
with check (id = (select auth.uid()) or private.is_admin());

create policy pets_select_related
on public.pets for select
to authenticated
using (
  owner_id = (select auth.uid())
  or private.is_admin()
  or exists (
    select 1
    from public.booking_pets bp
    join public.bookings b on b.id = bp.booking_id
    join public.listings l on l.id = b.listing_id
    where bp.pet_id = pets.id
      and l.host_id = (select auth.uid())
  )
);

create policy pets_insert_own
on public.pets for insert
to authenticated
with check (owner_id = (select auth.uid()));

create policy pets_update_own
on public.pets for update
to authenticated
using (owner_id = (select auth.uid()) or private.is_admin())
with check (owner_id = (select auth.uid()) or private.is_admin());

create policy pets_delete_own
on public.pets for delete
to authenticated
using (owner_id = (select auth.uid()) or private.is_admin());

create policy listings_select_public_or_owner
on public.listings for select
to anon, authenticated
using (
  status = 'active'
  or host_id = (select auth.uid())
  or private.is_admin()
);

create policy listings_insert_host
on public.listings for insert
to authenticated
with check (
  host_id = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.can_host = true
  )
);

create policy listings_update_own
on public.listings for update
to authenticated
using (host_id = (select auth.uid()) or private.is_admin())
with check (host_id = (select auth.uid()) or private.is_admin());

create policy listings_delete_own
on public.listings for delete
to authenticated
using (host_id = (select auth.uid()) or private.is_admin());

create policy blocked_dates_select
on public.listing_blocked_dates for select
to anon, authenticated
using (
  exists (
    select 1 from public.listings l
    where l.id = listing_id
      and (l.status = 'active' or l.host_id = (select auth.uid()) or private.is_admin())
  )
);

create policy blocked_dates_write_host
on public.listing_blocked_dates for all
to authenticated
using (
  exists (
    select 1 from public.listings l
    where l.id = listing_id and (l.host_id = (select auth.uid()) or private.is_admin())
  )
)
with check (
  exists (
    select 1 from public.listings l
    where l.id = listing_id and (l.host_id = (select auth.uid()) or private.is_admin())
  )
);

create policy bookings_select_participants
on public.bookings for select
to authenticated
using (
  tutor_id = (select auth.uid())
  or private.is_admin()
  or exists (
    select 1 from public.listings l
    where l.id = listing_id and l.host_id = (select auth.uid())
  )
);

create policy bookings_insert_tutor
on public.bookings for insert
to authenticated
with check (tutor_id = (select auth.uid()));

create policy bookings_update_participants
on public.bookings for update
to authenticated
using (
  tutor_id = (select auth.uid())
  or private.is_admin()
  or exists (
    select 1 from public.listings l
    where l.id = listing_id and l.host_id = (select auth.uid())
  )
)
with check (
  tutor_id = (select auth.uid())
  or private.is_admin()
  or exists (
    select 1 from public.listings l
    where l.id = listing_id and l.host_id = (select auth.uid())
  )
);

create policy booking_pets_select_participants
on public.booking_pets for select
to authenticated
using (
  exists (
    select 1
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    where b.id = booking_id
      and (
        b.tutor_id = (select auth.uid())
        or l.host_id = (select auth.uid())
        or private.is_admin()
      )
  )
);

create policy booking_pets_insert_tutor
on public.booking_pets for insert
to authenticated
with check (
  exists (
    select 1 from public.bookings b
    where b.id = booking_id and b.tutor_id = (select auth.uid())
  )
);

create policy daily_logs_select_participants
on public.daily_logs for select
to authenticated
using (
  exists (
    select 1
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    where b.id = booking_id
      and (
        b.tutor_id = (select auth.uid())
        or l.host_id = (select auth.uid())
        or private.is_admin()
      )
  )
);

create policy daily_logs_insert_host
on public.daily_logs for insert
to authenticated
with check (
  host_id = (select auth.uid())
  and exists (
    select 1
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    where b.id = booking_id and l.host_id = (select auth.uid())
  )
);

create policy messages_select_participants
on public.messages for select
to authenticated
using (
  exists (
    select 1
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    where b.id = booking_id
      and (
        b.tutor_id = (select auth.uid())
        or l.host_id = (select auth.uid())
        or private.is_admin()
      )
  )
);

create policy messages_insert_participants
on public.messages for insert
to authenticated
with check (
  sender_id = (select auth.uid())
  and exists (
    select 1
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    where b.id = booking_id
      and (b.tutor_id = (select auth.uid()) or l.host_id = (select auth.uid()))
  )
);

create policy reviews_select_visible
on public.reviews for select
to anon, authenticated
using (
  is_revealed = true
  or tutor_id = (select auth.uid())
  or host_id = (select auth.uid())
  or private.is_admin()
);

create policy reviews_insert_participants
on public.reviews for insert
to authenticated
with check (
  tutor_id = (select auth.uid()) or host_id = (select auth.uid())
);

create policy reviews_update_participants
on public.reviews for update
to authenticated
using (tutor_id = (select auth.uid()) or host_id = (select auth.uid()) or private.is_admin())
with check (tutor_id = (select auth.uid()) or host_id = (select auth.uid()) or private.is_admin());

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('pet-photos', 'pet-photos', true),
  ('listing-photos', 'listing-photos', true),
  ('stay-photos', 'stay-photos', true),
  ('vaccine-cards', 'vaccine-cards', false)
on conflict (id) do nothing;

create policy storage_public_read_media
on storage.objects for select
to anon, authenticated
using (bucket_id in ('avatars', 'pet-photos', 'listing-photos', 'stay-photos'));

create policy storage_auth_upload_own_folder
on storage.objects for insert
to authenticated
with check (
  bucket_id in ('avatars', 'pet-photos', 'listing-photos', 'stay-photos', 'vaccine-cards')
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy storage_auth_update_own_folder
on storage.objects for update
to authenticated
using (
  bucket_id in ('avatars', 'pet-photos', 'listing-photos', 'stay-photos', 'vaccine-cards')
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id in ('avatars', 'pet-photos', 'listing-photos', 'stay-photos', 'vaccine-cards')
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy storage_auth_delete_own_folder
on storage.objects for delete
to authenticated
using (
  bucket_id in ('avatars', 'pet-photos', 'listing-photos', 'stay-photos', 'vaccine-cards')
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy storage_owner_read_vaccine_cards
on storage.objects for select
to authenticated
using (
  bucket_id = 'vaccine-cards'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.daily_logs;
alter publication supabase_realtime add table public.bookings;
