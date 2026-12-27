-- Ficha do pet com nascimento, carteirinha virtual e declaração de responsabilidade.

alter table public.pets
  add column if not exists birth_date date,
  add column if not exists weight_kg numeric(5, 2),
  add column if not exists color text not null default '',
  add column if not exists microchip text not null default '',
  add column if not exists health_declared_at timestamptz,
  add column if not exists health_declaration_version text not null default '';

alter table public.pets
  drop constraint if exists pets_weight_kg_check;
alter table public.pets
  add constraint pets_weight_kg_check
  check (weight_kg is null or (weight_kg > 0 and weight_kg <= 200));

alter table public.pets
  drop constraint if exists pets_birth_date_check;
alter table public.pets
  add constraint pets_birth_date_check
  check (birth_date is null or birth_date <= current_date);

create table if not exists public.pet_vaccinations (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  vaccine_name text not null,
  applied_on date not null,
  next_due_on date,
  batch_code text not null default '',
  veterinarian_name text not null default '',
  created_at timestamptz not null default now(),
  constraint pet_vaccinations_name_check check (char_length(trim(vaccine_name)) >= 2),
  constraint pet_vaccinations_applied_check check (applied_on <= current_date),
  constraint pet_vaccinations_next_due_check check (next_due_on is null or next_due_on >= applied_on)
);

create index if not exists pet_vaccinations_pet_id_idx
  on public.pet_vaccinations (pet_id, applied_on desc);

alter table public.pet_vaccinations enable row level security;

grant select, insert, update, delete on public.pet_vaccinations to authenticated;

drop policy if exists pet_vaccinations_select_related on public.pet_vaccinations;
create policy pet_vaccinations_select_related
on public.pet_vaccinations for select
to authenticated
using (
  exists (
    select 1
    from public.pets pet
    where pet.id = pet_vaccinations.pet_id
      and (
        pet.owner_id = (select auth.uid())
        or private.is_admin()
        or exists (
          select 1
          from public.booking_pets bp
          join public.bookings b on b.id = bp.booking_id
          join public.listings l on l.id = b.listing_id
          where bp.pet_id = pet.id
            and l.host_id = (select auth.uid())
        )
      )
  )
);

drop policy if exists pet_vaccinations_insert_own on public.pet_vaccinations;
create policy pet_vaccinations_insert_own
on public.pet_vaccinations for insert
to authenticated
with check (
  exists (
    select 1
    from public.pets pet
    where pet.id = pet_id
      and pet.owner_id = (select auth.uid())
  )
);

drop policy if exists pet_vaccinations_update_own on public.pet_vaccinations;
create policy pet_vaccinations_update_own
on public.pet_vaccinations for update
to authenticated
using (
  exists (
    select 1
    from public.pets pet
    where pet.id = pet_vaccinations.pet_id
      and pet.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.pets pet
    where pet.id = pet_id
      and pet.owner_id = (select auth.uid())
  )
);

drop policy if exists pet_vaccinations_delete_own on public.pet_vaccinations;
create policy pet_vaccinations_delete_own
on public.pet_vaccinations for delete
to authenticated
using (
  exists (
    select 1
    from public.pets pet
    where pet.id = pet_vaccinations.pet_id
      and pet.owner_id = (select auth.uid())
  )
);

drop policy if exists storage_host_read_vaccine_cards on storage.objects;
create policy storage_host_read_vaccine_cards
on storage.objects for select
to authenticated
using (
  bucket_id = 'vaccine-cards'
  and exists (
    select 1
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    where l.host_id = (select auth.uid())
      and b.tutor_id::text = (storage.foldername(name))[1]
  )
);

drop policy if exists storage_admin_read_vaccine_cards on storage.objects;
create policy storage_admin_read_vaccine_cards
on storage.objects for select
to authenticated
using (
  bucket_id = 'vaccine-cards'
  and private.is_admin()
);
