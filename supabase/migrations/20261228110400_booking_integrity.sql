-- Reservas: preço, disponibilidade e transições de status controlados pelo banco.

create or replace function private.prepare_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  listing public.listings%rowtype;
  host public.profiles%rowtype;
begin
  if auth.uid() is null then
    return new;
  end if;

  -- Serializa reservas do mesmo anúncio para evitar sobreposição.
  select * into listing from public.listings where id = new.listing_id for update;
  if listing.id is null or listing.status <> 'active' then
    raise exception 'Este anúncio não está disponível.';
  end if;
  select * into host from public.profiles where id = listing.host_id;
  if not host.is_admin and not (
    host.can_host and host.host_registration_status = 'approved' and host.tutor_registration_status = 'approved'
  ) then
    raise exception 'Este anúncio não está disponível.';
  end if;
  if listing.host_id = new.tutor_id then
    raise exception 'Você não pode reservar o próprio anúncio.';
  end if;
  if new.check_in < (now() at time zone 'America/Sao_Paulo')::date then
    raise exception 'A data de entrada não pode estar no passado.';
  end if;
  if new.check_out <= new.check_in or new.check_out - new.check_in > 365 then
    raise exception 'Escolha um período de estadia válido.';
  end if;
  if new.pets_count < 1 or new.pets_count > listing.max_pets then
    raise exception 'A quantidade de pets excede o limite do anúncio.';
  end if;
  if exists (
    select 1 from public.listing_blocked_dates d
    where d.listing_id = listing.id and d.blocked_date >= new.check_in and d.blocked_date < new.check_out
  ) or exists (
    select 1 from public.bookings b
    where b.listing_id = listing.id
      and b.status in ('pending', 'confirmed', 'in_progress')
      and b.check_in < new.check_out and b.check_out > new.check_in
  ) then
    raise exception 'Essas datas não estão mais disponíveis.';
  end if;

  new.nights := new.check_out - new.check_in;
  new.price_per_night := listing.price_per_night;
  new.base_total := listing.price_per_night * new.nights;
  new.pet_extra_fee := greatest(new.pets_count - 1, 0) * 35 * new.nights;
  new.cleaning_fee := listing.cleaning_fee;
  new.total_amount := new.base_total + new.pet_extra_fee + new.cleaning_fee;
  new.service_fee := round(new.total_amount * listing.service_fee_percent / 100, 2);
  new.security_deposit := listing.security_deposit;
  new.cancellation_policy := listing.cancellation_policy;
  new.status := case when listing.is_instant_book then 'confirmed' else 'pending' end;
  new.health_instructions := nullif(left(trim(coalesce(new.health_instructions, '')), 2000), '');
  new.rejection_reason := null;
  new.check_in_completed := false;
  new.check_in_photo_url := null;
  new.check_in_notes := null;
  new.check_in_completed_at := null;
  new.check_out_completed := false;
  new.deposit_released := false;
  new.check_out_notes := null;
  new.check_out_completed_at := null;
  new.created_at := now();
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists bookings_prepare on public.bookings;
create trigger bookings_prepare
before insert on public.bookings
for each row execute function private.prepare_booking();

create or replace function private.guard_booking_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  host uuid;
  requested public.bookings%rowtype := new;
begin
  if uid is null or private.is_admin() then
    return new;
  end if;

  select l.host_id into host from public.listings l where l.id = old.listing_id;
  new := old;

  if uid = host and old.status = 'pending' and requested.status = 'confirmed' then
    new.status := 'confirmed';
  elsif uid = host and old.status = 'pending' and requested.status = 'cancelled' then
    new.status := 'cancelled';
    new.rejection_reason := left(coalesce(requested.rejection_reason, ''), 500);
  elsif uid = host and old.status = 'confirmed' and requested.status = 'in_progress' then
    new.status := 'in_progress';
    new.check_in_completed := true;
    new.check_in_notes := left(coalesce(requested.check_in_notes, ''), 2000);
    new.check_in_photo_url := requested.check_in_photo_url;
    new.check_in_completed_at := now();
  elsif uid = host and old.status = 'in_progress' and requested.status = 'completed' then
    new.status := 'completed';
    new.check_out_completed := true;
    new.deposit_released := true;
    new.check_out_notes := left(coalesce(requested.check_out_notes, ''), 2000);
    new.check_out_completed_at := now();
  else
    raise exception 'Esta alteração da reserva não é permitida.';
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_guard_update on public.bookings;
create trigger bookings_guard_update
before update on public.bookings
for each row execute function private.guard_booking_update();

create or replace function private.validate_booking_pet()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  booking public.bookings%rowtype;
  pet public.pets%rowtype;
  species text[];
begin
  if auth.uid() is null then
    return new;
  end if;

  select * into booking from public.bookings where id = new.booking_id for update;
  select * into pet from public.pets where id = new.pet_id;
  if pet.id is null or pet.owner_id is distinct from booking.tutor_id then
    raise exception 'Escolha apenas pets da sua conta.';
  end if;
  if booking.status not in ('pending', 'confirmed') or booking.created_at < now() - interval '10 minutes' then
    raise exception 'Os pets desta reserva não podem mais ser alterados.';
  end if;
  if (select count(*) from public.booking_pets bp where bp.booking_id = booking.id) >= booking.pets_count then
    raise exception 'A reserva já tem todos os pets informados.';
  end if;
  select l.accepted_species into species from public.listings l where l.id = booking.listing_id;
  if not pet.species = any (species) then
    raise exception 'Esta acomodação não aceita o tipo de pet selecionado.';
  end if;
  if not pet.is_vaccinated then
    raise exception 'Há pet com vacinas pendentes. Atualize o perfil antes de reservar.';
  end if;
  return new;
end;
$$;

drop trigger if exists booking_pets_validate on public.booking_pets;
create trigger booking_pets_validate
before insert on public.booking_pets
for each row execute function private.validate_booking_pet();

create or replace function public.create_booking(
  p_listing_id uuid,
  p_check_in date,
  p_check_out date,
  p_pet_ids uuid[],
  p_health_instructions text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  new_booking uuid;
  pets uuid[];
begin
  if uid is null then
    raise exception 'Faça login para reservar.';
  end if;
  if not exists (
    select 1 from public.profiles p where p.id = uid and (p.is_admin or p.tutor_registration_status = 'approved')
  ) then
    raise exception 'Conclua o cadastro de tutor para reservar.';
  end if;

  select coalesce(array_agg(distinct pet), '{}') into pets from unnest(p_pet_ids) pet where pet is not null;
  if cardinality(pets) = 0 then
    raise exception 'Selecione o pet que irá se hospedar.';
  end if;

  insert into public.bookings (
    listing_id, tutor_id, check_in, check_out, nights, pets_count,
    price_per_night, base_total, total_amount, cancellation_policy, health_instructions
  ) values (
    p_listing_id, uid, p_check_in, p_check_out, 1, cardinality(pets), 0, 0, 0, '', p_health_instructions
  ) returning id into new_booking;

  insert into public.booking_pets (booking_id, pet_id)
  select new_booking, pet from unnest(pets) pet;
  return new_booking;
end;
$$;
