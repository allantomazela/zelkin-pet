-- Limites de upload, documentos de identidade imutáveis e acesso mais restrito a dados de pets.

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id in ('avatars', 'pet-photos', 'listing-photos', 'stay-photos');

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
where id in ('vaccine-cards', 'kyc-documents');

-- Cada envio de documento gera um arquivo novo; o arquivo conferido não pode ser trocado.
drop policy if exists storage_kyc_update_own on storage.objects;
drop policy if exists storage_kyc_delete_own on storage.objects;

drop policy if exists storage_host_read_vaccine_cards on storage.objects;
create policy storage_host_read_vaccine_cards on storage.objects
for select to authenticated
using (
  bucket_id = 'vaccine-cards'
  and exists (
    select 1
    from public.pets pet
    join public.booking_pets bp on bp.pet_id = pet.id
    join public.bookings b on b.id = bp.booking_id
    join public.listings l on l.id = b.listing_id
    where pet.vaccine_card_url = objects.name
      and l.host_id = (select auth.uid())
      and b.status in ('pending', 'confirmed', 'in_progress')
  )
);

drop policy if exists pets_select_related on public.pets;
create policy pets_select_related on public.pets
for select to authenticated
using (
  owner_id = (select auth.uid())
  or private.is_admin()
  or exists (
    select 1
    from public.booking_pets bp
    join public.bookings b on b.id = bp.booking_id
    join public.listings l on l.id = b.listing_id
    where bp.pet_id = pets.id and l.host_id = (select auth.uid()) and b.status <> 'cancelled'
  )
);

drop policy if exists pet_vaccinations_select_related on public.pet_vaccinations;
create policy pet_vaccinations_select_related on public.pet_vaccinations
for select to authenticated
using (
  exists (
    select 1 from public.pets pet
    where pet.id = pet_vaccinations.pet_id
      and (
        pet.owner_id = (select auth.uid())
        or private.is_admin()
        or exists (
          select 1
          from public.booking_pets bp
          join public.bookings b on b.id = bp.booking_id
          join public.listings l on l.id = b.listing_id
          where bp.pet_id = pet.id and l.host_id = (select auth.uid())
            and b.status in ('pending', 'confirmed', 'in_progress')
        )
      )
  )
);

drop policy if exists listings_insert_host on public.listings;
create policy listings_insert_host on public.listings
for insert to authenticated
with check (
  host_id = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.can_host
      and (p.is_admin or (p.host_registration_status = 'approved' and p.tutor_registration_status = 'approved'))
  )
);

drop policy if exists bookings_update_participants on public.bookings;
create policy bookings_update_host on public.bookings
for update to authenticated
using (
  private.is_admin()
  or exists (select 1 from public.listings l where l.id = bookings.listing_id and l.host_id = (select auth.uid()))
)
with check (
  private.is_admin()
  or exists (select 1 from public.listings l where l.id = bookings.listing_id and l.host_id = (select auth.uid()))
);

-- Função auxiliar evita recursão entre as políticas de profiles, bookings e listings.
create or replace function private.shares_booking_with(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.bookings b
    join public.listings l on l.id = b.listing_id
    where (b.tutor_id = p_profile_id and l.host_id = auth.uid())
       or (l.host_id = p_profile_id and b.tutor_id = auth.uid())
  );
$$;

drop policy if exists profiles_select_visible on public.profiles;
create policy profiles_select_visible on public.profiles
for select to anon, authenticated
using (
  can_host = true
  or id = (select auth.uid())
  or private.is_admin()
  or private.shares_booking_with(id)
);

-- Um tutor com reserva ativa continua vendo o anúncio mesmo se ele for pausado.
create or replace function private.has_booking_on_listing(p_listing_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.bookings b
    where b.listing_id = p_listing_id and b.tutor_id = auth.uid()
  );
$$;

drop policy if exists listings_select_public_or_owner on public.listings;
create policy listings_select_public_or_owner on public.listings
for select to anon, authenticated
using (
  status = 'active'
  or host_id = (select auth.uid())
  or private.is_admin()
  or private.has_booking_on_listing(id)
);
