-- Cadastro de dog walker para pessoas com identidade já validada no Zelkin Pet.

alter table public.profiles
  add column if not exists walker_registration_status text not null default 'not_started';

alter table public.profiles
  drop constraint if exists profiles_walker_registration_status_check;

alter table public.profiles
  add constraint profiles_walker_registration_status_check
    check (walker_registration_status in ('not_started', 'incomplete', 'pending_review', 'approved', 'rejected'));

alter table public.profile_private
  add column if not exists walker_phone text not null default '',
  add column if not exists walker_whatsapp text not null default '',
  add column if not exists walker_cep text not null default '',
  add column if not exists walker_street text not null default '',
  add column if not exists walker_address_number text not null default '',
  add column if not exists walker_complement text not null default '',
  add column if not exists walker_neighborhood text not null default '',
  add column if not exists walker_city text not null default '',
  add column if not exists walker_state text not null default '',
  add column if not exists walker_bio text not null default '',
  add column if not exists walker_accepted_sizes text[] not null default '{}',
  add column if not exists walker_max_dogs integer not null default 1,
  add column if not exists walker_duration_minutes integer not null default 30,
  add column if not exists walker_weekdays boolean not null default true,
  add column if not exists walker_weekends boolean not null default false,
  add column if not exists walker_offers_pickup boolean not null default true,
  add column if not exists declared_walker_responsibility_at timestamptz,
  add column if not exists accepted_walker_terms_at timestamptz;

alter table public.profile_private
  drop constraint if exists profile_private_walker_state_check,
  drop constraint if exists profile_private_walker_max_dogs_check,
  drop constraint if exists profile_private_walker_duration_check;

alter table public.profile_private
  add constraint profile_private_walker_state_check
    check (walker_state = '' or walker_state ~ '^[A-Z]{2}$'),
  add constraint profile_private_walker_max_dogs_check
    check (walker_max_dogs between 1 and 6),
  add constraint profile_private_walker_duration_check
    check (walker_duration_minutes in (30, 45, 60, 90));

alter table public.registration_reviews
  drop constraint if exists registration_reviews_persona_check;

alter table public.registration_reviews
  add constraint registration_reviews_persona_check
    check (persona in ('tutor', 'host', 'vet', 'walker'));

create table if not exists public.dog_walker_listings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  display_name text not null,
  phone text not null,
  whatsapp text not null default '',
  city text not null,
  state text not null,
  neighborhood text not null default '',
  bio text not null default '',
  accepted_sizes text[] not null default '{}',
  max_dogs integer not null default 1,
  duration_minutes integer not null default 30,
  available_weekdays boolean not null default true,
  available_weekends boolean not null default false,
  offers_pickup boolean not null default true,
  listing_status text not null default 'active' check (listing_status in ('active', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dog_walker_listings_state_check check (state ~ '^[A-Z]{2}$'),
  constraint dog_walker_listings_max_dogs_check check (max_dogs between 1 and 6),
  constraint dog_walker_listings_duration_check check (duration_minutes in (30, 45, 60, 90))
);

create index if not exists dog_walker_listings_city_idx
  on public.dog_walker_listings (listing_status, state, city);

drop trigger if exists dog_walker_listings_set_updated_at on public.dog_walker_listings;
create trigger dog_walker_listings_set_updated_at
before update on public.dog_walker_listings
for each row execute function private.set_updated_at();

alter table public.dog_walker_listings enable row level security;

grant select on public.dog_walker_listings to anon, authenticated;
grant update on public.dog_walker_listings to authenticated;

drop policy if exists dog_walker_listings_select_visible on public.dog_walker_listings;
create policy dog_walker_listings_select_visible
on public.dog_walker_listings for select
to anon, authenticated
using (
  listing_status = 'active'
  or user_id = (select auth.uid())
  or private.is_admin()
);

drop policy if exists dog_walker_listings_update_own on public.dog_walker_listings;
create policy dog_walker_listings_update_own
on public.dog_walker_listings for update
to authenticated
using (user_id = (select auth.uid()) or private.is_admin())
with check (user_id = (select auth.uid()) or private.is_admin());

create or replace function private.protect_dog_walker_listing()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if private.is_admin() then
    return new;
  end if;
  new.user_id := old.user_id;
  new.display_name := old.display_name;
  new.city := old.city;
  new.state := old.state;
  new.neighborhood := old.neighborhood;
  new.accepted_sizes := old.accepted_sizes;
  new.max_dogs := old.max_dogs;
  return new;
end;
$$;

drop trigger if exists dog_walker_listings_protect_identity on public.dog_walker_listings;
create trigger dog_walker_listings_protect_identity
before update on public.dog_walker_listings
for each row execute function private.protect_dog_walker_listing();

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
    if current_user = 'authenticated' then
      new.can_host := old.can_host;
      new.tutor_registration_status := old.tutor_registration_status;
      new.host_registration_status := old.host_registration_status;
      new.vet_registration_status := old.vet_registration_status;
      new.walker_registration_status := old.walker_registration_status;
    end if;
  end if;
  return new;
end;
$$;

create or replace function private.protect_private_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tutor_status text;
  host_status text;
  vet_status text;
  walker_status text;
begin
  if private.is_admin() then
    return new;
  end if;

  select tutor_registration_status, host_registration_status, vet_registration_status, walker_registration_status
    into tutor_status, host_status, vet_status, walker_status
  from public.profiles
  where id = new.user_id;

  if tutor_status = 'pending_review' then
    new.legal_name := old.legal_name;
    new.cpf := old.cpf;
    new.birth_date := old.birth_date;
    new.phone := old.phone;
    new.cep := old.cep;
    new.street := old.street;
    new.address_number := old.address_number;
    new.complement := old.complement;
    new.neighborhood := old.neighborhood;
    new.city := old.city;
    new.state := old.state;
    new.id_document_type := old.id_document_type;
    new.accepted_terms_at := old.accepted_terms_at;
    new.accepted_privacy_at := old.accepted_privacy_at;
    new.declared_truth_at := old.declared_truth_at;
  end if;

  if host_status = 'pending_review' then
    new.host_phone := old.host_phone;
    new.host_cep := old.host_cep;
    new.host_street := old.host_street;
    new.host_address_number := old.host_address_number;
    new.host_complement := old.host_complement;
    new.host_neighborhood := old.host_neighborhood;
    new.host_city := old.host_city;
    new.host_state := old.host_state;
    new.host_emergency_name := old.host_emergency_name;
    new.host_emergency_phone := old.host_emergency_phone;
    new.host_emergency_relation := old.host_emergency_relation;
    new.house_rules := old.house_rules;
    new.pix_key_type := old.pix_key_type;
    new.pix_key := old.pix_key;
    new.declared_host_responsibility_at := old.declared_host_responsibility_at;
  end if;

  if vet_status = 'pending_review' then
    new.vet_legal_name := old.vet_legal_name;
    new.vet_cpf := old.vet_cpf;
    new.vet_crmv_number := old.vet_crmv_number;
    new.vet_crmv_state := old.vet_crmv_state;
    new.vet_phone := old.vet_phone;
    new.vet_whatsapp := old.vet_whatsapp;
    new.vet_clinic_name := old.vet_clinic_name;
    new.vet_cep := old.vet_cep;
    new.vet_street := old.vet_street;
    new.vet_address_number := old.vet_address_number;
    new.vet_complement := old.vet_complement;
    new.vet_neighborhood := old.vet_neighborhood;
    new.vet_city := old.vet_city;
    new.vet_state := old.vet_state;
    new.vet_bio := old.vet_bio;
    new.vet_accepted_species := old.vet_accepted_species;
    new.vet_offers_emergency := old.vet_offers_emergency;
    new.vet_offers_24h := old.vet_offers_24h;
    new.vet_home_visits := old.vet_home_visits;
    new.declared_vet_responsibility_at := old.declared_vet_responsibility_at;
    new.accepted_vet_terms_at := old.accepted_vet_terms_at;
  end if;

  if walker_status = 'pending_review' then
    new.walker_phone := old.walker_phone;
    new.walker_whatsapp := old.walker_whatsapp;
    new.walker_cep := old.walker_cep;
    new.walker_street := old.walker_street;
    new.walker_address_number := old.walker_address_number;
    new.walker_complement := old.walker_complement;
    new.walker_neighborhood := old.walker_neighborhood;
    new.walker_city := old.walker_city;
    new.walker_state := old.walker_state;
    new.walker_bio := old.walker_bio;
    new.walker_accepted_sizes := old.walker_accepted_sizes;
    new.walker_max_dogs := old.walker_max_dogs;
    new.walker_duration_minutes := old.walker_duration_minutes;
    new.walker_weekdays := old.walker_weekdays;
    new.walker_weekends := old.walker_weekends;
    new.walker_offers_pickup := old.walker_offers_pickup;
    new.declared_walker_responsibility_at := old.declared_walker_responsibility_at;
    new.accepted_walker_terms_at := old.accepted_walker_terms_at;
  end if;

  return new;
end;
$$;

create or replace function private.collect_walker_risk_flags(p_user_id uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  priv public.profile_private%rowtype;
  profile public.profiles%rowtype;
  flags text[] := '{}';
  phone_digits text;
begin
  select * into profile from public.profiles where id = p_user_id;
  select * into priv from public.profile_private where user_id = p_user_id;

  if profile.id is null or priv.user_id is null then
    return array['cadastro_incompleto'];
  end if;
  if profile.tutor_registration_status <> 'approved' and not profile.is_admin then
    flags := array_append(flags, 'identidade_nao_validada');
  end if;
  if not exists (
    select 1 from public.profile_documents d where d.user_id = p_user_id and d.kind = 'id_front'
  ) or not exists (
    select 1 from public.profile_documents d where d.user_id = p_user_id and d.kind = 'selfie'
  ) then
    flags := array_append(flags, 'documentos_pendentes');
  end if;
  if not private.is_valid_br_phone(priv.walker_phone) then
    flags := array_append(flags, 'telefone_invalido');
  end if;
  if priv.walker_whatsapp <> '' and not private.is_valid_br_phone(priv.walker_whatsapp) then
    flags := array_append(flags, 'whatsapp_invalido');
  end if;
  if not private.is_valid_cep(priv.walker_cep)
     or length(trim(priv.walker_street)) < 3
     or length(trim(priv.walker_address_number)) < 1
     or length(trim(priv.walker_neighborhood)) < 2
     or length(trim(priv.walker_city)) < 2
     or priv.walker_state !~ '^[A-Z]{2}$' then
    flags := array_append(flags, 'endereco_incompleto');
  end if;
  if coalesce(array_length(priv.walker_accepted_sizes, 1), 0) < 1 then
    flags := array_append(flags, 'portes_pendentes');
  end if;
  if length(trim(priv.walker_bio)) < 20 then
    flags := array_append(flags, 'bio_incompleta');
  end if;
  if not priv.walker_weekdays and not priv.walker_weekends then
    flags := array_append(flags, 'disponibilidade_pendente');
  end if;
  if priv.declared_walker_responsibility_at is null or priv.accepted_walker_terms_at is null then
    flags := array_append(flags, 'consentimentos_pendentes');
  end if;
  if private.is_disposable_email(profile.email) then
    flags := array_append(flags, 'email_descartavel');
  end if;

  phone_digits := private.normalize_digits(priv.walker_phone);
  if phone_digits <> '' and exists (
    select 1 from public.profile_private other
    where other.user_id <> p_user_id
      and private.normalize_digits(other.walker_phone) = phone_digits
  ) then
    flags := array_append(flags, 'telefone_duplicado');
  end if;

  return flags;
end;
$$;

create or replace function private.hard_walker_registration_flags(p_flags text[])
returns boolean
language sql
immutable
as $$
  select p_flags && array[
    'cadastro_incompleto', 'identidade_nao_validada', 'documentos_pendentes',
    'telefone_invalido', 'whatsapp_invalido', 'endereco_incompleto',
    'portes_pendentes', 'bio_incompleta', 'disponibilidade_pendente',
    'consentimentos_pendentes'
  ];
$$;

create or replace function private.publish_dog_walker_listing(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  priv public.profile_private%rowtype;
  profile public.profiles%rowtype;
begin
  select * into priv from public.profile_private where user_id = p_user_id;
  select * into profile from public.profiles where id = p_user_id;
  if priv.user_id is null then
    raise exception 'Cadastro de dog walker não encontrado.';
  end if;

  insert into public.dog_walker_listings (
    user_id, display_name, phone, whatsapp, city, state, neighborhood, bio,
    accepted_sizes, max_dogs, duration_minutes, available_weekdays, available_weekends,
    offers_pickup, listing_status
  )
  values (
    p_user_id,
    coalesce(nullif(trim(priv.legal_name), ''), profile.full_name),
    priv.walker_phone,
    coalesce(nullif(priv.walker_whatsapp, ''), priv.walker_phone),
    priv.walker_city,
    priv.walker_state,
    priv.walker_neighborhood,
    priv.walker_bio,
    priv.walker_accepted_sizes,
    priv.walker_max_dogs,
    priv.walker_duration_minutes,
    priv.walker_weekdays,
    priv.walker_weekends,
    priv.walker_offers_pickup,
    'active'
  )
  on conflict (user_id) do update set
    display_name = excluded.display_name,
    phone = excluded.phone,
    whatsapp = excluded.whatsapp,
    city = excluded.city,
    state = excluded.state,
    neighborhood = excluded.neighborhood,
    bio = excluded.bio,
    accepted_sizes = excluded.accepted_sizes,
    max_dogs = excluded.max_dogs,
    duration_minutes = excluded.duration_minutes,
    available_weekdays = excluded.available_weekdays,
    available_weekends = excluded.available_weekends,
    offers_pickup = excluded.offers_pickup,
    listing_status = 'active';
end;
$$;

create or replace function public.submit_walker_registration()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  flags text[];
  tutor_status text;
  is_admin boolean;
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro de dog walker.';
  end if;

  select tutor_registration_status, is_admin
    into tutor_status, is_admin
  from public.profiles
  where id = uid;
  if not coalesce(is_admin, false) and tutor_status is distinct from 'approved' then
    raise exception 'Conclua e aprove o cadastro de identidade antes de se tornar dog walker.';
  end if;

  flags := private.collect_walker_risk_flags(uid);
  if private.hard_walker_registration_flags(flags) then
    update public.profiles
      set walker_registration_status = 'incomplete'
      where id = uid;
    update public.profile_private
      set risk_flags = flags
      where user_id = uid;
    return jsonb_build_object('status', 'incomplete', 'flags', flags);
  end if;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set walker_registration_status = 'pending_review'
    where id = uid;

  update public.registration_reviews
    set risk_flags = flags
    where user_id = uid and persona = 'walker' and status = 'pending';
  if not found then
    insert into public.registration_reviews (user_id, persona, status, risk_flags)
    values (uid, 'walker', 'pending', flags);
  end if;

  return jsonb_build_object('status', 'pending_review', 'flags', flags);
end;
$$;

create or replace function public.review_registration(
  p_review_id uuid,
  p_approve boolean,
  p_notes text default ''
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  review public.registration_reviews%rowtype;
begin
  if not private.is_admin() then
    raise exception 'Apenas a administração pode revisar cadastros.';
  end if;

  select * into review from public.registration_reviews where id = p_review_id;
  if review.id is null or review.status <> 'pending' then
    raise exception 'Revisão não encontrada ou já concluída.';
  end if;

  update public.registration_reviews
    set status = case when p_approve then 'approved' else 'rejected' end,
        notes = coalesce(p_notes, ''),
        reviewed_by = auth.uid(),
        reviewed_at = now()
    where id = p_review_id;

  if review.persona = 'tutor' then
    update public.profiles
      set tutor_registration_status = case when p_approve then 'approved' else 'rejected' end
      where id = review.user_id;
  elsif review.persona = 'host' then
    update public.profiles
      set host_registration_status = case when p_approve then 'approved' else 'rejected' end,
          can_host = p_approve
      where id = review.user_id;
  elsif review.persona = 'vet' then
    update public.profiles
      set vet_registration_status = case when p_approve then 'approved' else 'rejected' end
      where id = review.user_id;
    if p_approve then
      perform private.publish_veterinarian_listing(review.user_id);
    else
      update public.veterinarian_listings
        set listing_status = 'paused'
        where user_id = review.user_id;
    end if;
  elsif review.persona = 'walker' then
    update public.profiles
      set walker_registration_status = case when p_approve then 'approved' else 'rejected' end
      where id = review.user_id;
    if p_approve then
      perform private.publish_dog_walker_listing(review.user_id);
    else
      update public.dog_walker_listings
        set listing_status = 'paused'
        where user_id = review.user_id;
    end if;
  end if;
end;
$$;

revoke all on function public.submit_walker_registration() from public;
revoke all on function public.review_registration(uuid, boolean, text) from public;
grant execute on function public.submit_walker_registration() to authenticated;
grant execute on function public.review_registration(uuid, boolean, text) to authenticated;
