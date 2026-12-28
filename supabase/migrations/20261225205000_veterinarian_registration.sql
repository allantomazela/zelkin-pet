-- Cadastro gratuito de veterinários, revisão e diretório público para acionamento.

alter table public.profiles
  add column if not exists vet_registration_status text not null default 'not_started';

alter table public.profiles
  drop constraint if exists profiles_vet_registration_status_check;

alter table public.profiles
  add constraint profiles_vet_registration_status_check
    check (vet_registration_status in ('not_started', 'incomplete', 'pending_review', 'approved', 'rejected'));

alter table public.profile_private
  add column if not exists vet_legal_name text not null default '',
  add column if not exists vet_cpf text,
  add column if not exists vet_crmv_number text not null default '',
  add column if not exists vet_crmv_state text not null default '',
  add column if not exists vet_phone text not null default '',
  add column if not exists vet_whatsapp text not null default '',
  add column if not exists vet_clinic_name text not null default '',
  add column if not exists vet_cep text not null default '',
  add column if not exists vet_street text not null default '',
  add column if not exists vet_address_number text not null default '',
  add column if not exists vet_complement text not null default '',
  add column if not exists vet_neighborhood text not null default '',
  add column if not exists vet_city text not null default '',
  add column if not exists vet_state text not null default '',
  add column if not exists vet_bio text not null default '',
  add column if not exists vet_accepted_species text[] not null default '{}',
  add column if not exists vet_offers_emergency boolean not null default false,
  add column if not exists vet_offers_24h boolean not null default false,
  add column if not exists vet_home_visits boolean not null default false,
  add column if not exists declared_vet_responsibility_at timestamptz,
  add column if not exists accepted_vet_terms_at timestamptz;

alter table public.profile_private
  drop constraint if exists profile_private_vet_cpf_format,
  drop constraint if exists profile_private_vet_crmv_state_check;

alter table public.profile_private
  add constraint profile_private_vet_cpf_format
    check (vet_cpf is null or vet_cpf ~ '^[0-9]{11}$'),
  add constraint profile_private_vet_crmv_state_check
    check (vet_crmv_state = '' or vet_crmv_state ~ '^[A-Z]{2}$');

create unique index if not exists profile_private_vet_crmv_unique
  on public.profile_private (vet_crmv_state, vet_crmv_number)
  where vet_crmv_number <> '' and vet_crmv_state <> '';

alter table public.profile_documents
  drop constraint if exists profile_documents_kind_check;

alter table public.profile_documents
  add constraint profile_documents_kind_check
    check (kind in ('id_front', 'selfie', 'proof_of_address', 'crmv_card'));

alter table public.registration_reviews
  drop constraint if exists registration_reviews_persona_check;

alter table public.registration_reviews
  add constraint registration_reviews_persona_check
    check (persona in ('tutor', 'host', 'vet'));

create table if not exists public.veterinarian_listings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  display_name text not null,
  clinic_name text not null default '',
  crmv_number text not null,
  crmv_state text not null,
  phone text not null,
  whatsapp text not null default '',
  city text not null,
  state text not null,
  neighborhood text not null default '',
  bio text not null default '',
  accepted_species text[] not null default '{}',
  offers_emergency boolean not null default false,
  offers_24h boolean not null default false,
  home_visits boolean not null default false,
  listing_status text not null default 'active' check (listing_status in ('active', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint veterinarian_listings_crmv_state_check check (crmv_state ~ '^[A-Z]{2}$'),
  constraint veterinarian_listings_state_check check (state ~ '^[A-Z]{2}$')
);

create unique index if not exists veterinarian_listings_crmv_unique
  on public.veterinarian_listings (crmv_state, crmv_number);

create index if not exists veterinarian_listings_city_idx
  on public.veterinarian_listings (listing_status, state, city);

drop trigger if exists veterinarian_listings_set_updated_at on public.veterinarian_listings;
create trigger veterinarian_listings_set_updated_at
before update on public.veterinarian_listings
for each row execute function private.set_updated_at();

alter table public.veterinarian_listings enable row level security;

grant select on public.veterinarian_listings to anon, authenticated;
grant update on public.veterinarian_listings to authenticated;

create policy veterinarian_listings_select_visible
on public.veterinarian_listings for select
to anon, authenticated
using (
  listing_status = 'active'
  or user_id = (select auth.uid())
  or private.is_admin()
);

create policy veterinarian_listings_update_own
on public.veterinarian_listings for update
to authenticated
using (user_id = (select auth.uid()) or private.is_admin())
with check (user_id = (select auth.uid()) or private.is_admin());

create or replace function private.protect_veterinarian_listing()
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
  new.crmv_number := old.crmv_number;
  new.crmv_state := old.crmv_state;
  new.clinic_name := old.clinic_name;
  new.city := old.city;
  new.state := old.state;
  new.neighborhood := old.neighborhood;
  new.accepted_species := old.accepted_species;
  return new;
end;
$$;

drop trigger if exists veterinarian_listings_protect_identity on public.veterinarian_listings;
create trigger veterinarian_listings_protect_identity
before update on public.veterinarian_listings
for each row execute function private.protect_veterinarian_listing();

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
begin
  if private.is_admin() then
    return new;
  end if;

  select tutor_registration_status, host_registration_status, vet_registration_status
    into tutor_status, host_status, vet_status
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

  return new;
end;
$$;

create or replace function private.protect_kyc_documents()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tutor_status text;
  host_status text;
  vet_status text;
  target_user uuid := coalesce(new.user_id, old.user_id);
  target_kind text := coalesce(new.kind, old.kind);
begin
  if private.is_admin() then
    return coalesce(new, old);
  end if;

  select tutor_registration_status, host_registration_status, vet_registration_status
    into tutor_status, host_status, vet_status
  from public.profiles
  where id = target_user;

  if target_kind in ('id_front', 'selfie') and tutor_status = 'pending_review' then
    raise exception 'Os documentos de identidade ficam bloqueados enquanto o cadastro estiver em análise.';
  end if;
  if target_kind = 'proof_of_address' and host_status = 'pending_review' then
    raise exception 'O comprovante de endereço fica bloqueado enquanto o cadastro estiver em análise.';
  end if;
  if target_kind = 'crmv_card' and vet_status = 'pending_review' then
    raise exception 'A carteira do CRMV fica bloqueada enquanto o cadastro estiver em análise.';
  end if;

  return coalesce(new, old);
end;
$$;

create or replace function private.is_valid_crmv(p_number text)
returns boolean
language sql
immutable
as $$
  select private.normalize_digits(p_number) ~ '^[0-9]{3,8}$';
$$;

create or replace function private.collect_vet_risk_flags(p_user_id uuid)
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
  if not private.looks_like_full_name(priv.vet_legal_name) then
    flags := array_append(flags, 'nome_incompleto');
  end if;
  if not private.is_valid_cpf(priv.vet_cpf) then
    flags := array_append(flags, 'cpf_invalido');
  end if;
  if not private.is_valid_crmv(priv.vet_crmv_number) or priv.vet_crmv_state !~ '^[A-Z]{2}$' then
    flags := array_append(flags, 'crmv_invalido');
  end if;
  if length(trim(priv.vet_clinic_name)) < 2 then
    flags := array_append(flags, 'clinica_incompleta');
  end if;
  if not private.is_valid_br_phone(priv.vet_phone) then
    flags := array_append(flags, 'telefone_invalido');
  end if;
  if priv.vet_whatsapp <> '' and not private.is_valid_br_phone(priv.vet_whatsapp) then
    flags := array_append(flags, 'whatsapp_invalido');
  end if;
  if not private.is_valid_cep(priv.vet_cep)
     or length(trim(priv.vet_street)) < 3
     or length(trim(priv.vet_address_number)) < 1
     or length(trim(priv.vet_neighborhood)) < 2
     or length(trim(priv.vet_city)) < 2
     or priv.vet_state !~ '^[A-Z]{2}$' then
    flags := array_append(flags, 'endereco_incompleto');
  end if;
  if coalesce(array_length(priv.vet_accepted_species, 1), 0) < 1 then
    flags := array_append(flags, 'especies_pendentes');
  end if;
  if length(trim(priv.vet_bio)) < 20 then
    flags := array_append(flags, 'bio_incompleta');
  end if;
  if priv.declared_vet_responsibility_at is null or priv.accepted_vet_terms_at is null then
    flags := array_append(flags, 'consentimentos_pendentes');
  end if;
  if not exists (
    select 1 from public.profile_documents d where d.user_id = p_user_id and d.kind = 'crmv_card'
  ) then
    flags := array_append(flags, 'crmv_documento_pendente');
  end if;
  if private.is_disposable_email(profile.email) then
    flags := array_append(flags, 'email_descartavel');
  end if;

  phone_digits := private.normalize_digits(priv.vet_phone);
  if phone_digits <> '' and exists (
    select 1 from public.profile_private other
    where other.user_id <> p_user_id
      and private.normalize_digits(other.vet_phone) = phone_digits
  ) then
    flags := array_append(flags, 'telefone_duplicado');
  end if;

  if priv.vet_crmv_number <> '' and exists (
    select 1 from public.profile_private other
    where other.user_id <> p_user_id
      and other.vet_crmv_state = priv.vet_crmv_state
      and other.vet_crmv_number = priv.vet_crmv_number
  ) then
    flags := array_append(flags, 'crmv_duplicado');
  end if;

  return flags;
end;
$$;

create or replace function private.hard_vet_registration_flags(p_flags text[])
returns boolean
language sql
immutable
as $$
  select p_flags && array[
    'cadastro_incompleto', 'nome_incompleto', 'cpf_invalido', 'crmv_invalido',
    'clinica_incompleta', 'telefone_invalido', 'whatsapp_invalido', 'endereco_incompleto',
    'especies_pendentes', 'bio_incompleta', 'consentimentos_pendentes',
    'crmv_documento_pendente', 'crmv_duplicado'
  ];
$$;

create or replace function private.publish_veterinarian_listing(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  priv public.profile_private%rowtype;
begin
  select * into priv from public.profile_private where user_id = p_user_id;
  if priv.user_id is null then
    raise exception 'Cadastro de veterinário não encontrado.';
  end if;

  insert into public.veterinarian_listings (
    user_id, display_name, clinic_name, crmv_number, crmv_state, phone, whatsapp,
    city, state, neighborhood, bio, accepted_species, offers_emergency, offers_24h,
    home_visits, listing_status
  )
  values (
    p_user_id,
    priv.vet_legal_name,
    priv.vet_clinic_name,
    priv.vet_crmv_number,
    priv.vet_crmv_state,
    priv.vet_phone,
    coalesce(nullif(priv.vet_whatsapp, ''), priv.vet_phone),
    priv.vet_city,
    priv.vet_state,
    priv.vet_neighborhood,
    priv.vet_bio,
    priv.vet_accepted_species,
    priv.vet_offers_emergency,
    priv.vet_offers_24h,
    priv.vet_home_visits,
    'active'
  )
  on conflict (user_id) do update set
    display_name = excluded.display_name,
    clinic_name = excluded.clinic_name,
    crmv_number = excluded.crmv_number,
    crmv_state = excluded.crmv_state,
    phone = excluded.phone,
    whatsapp = excluded.whatsapp,
    city = excluded.city,
    state = excluded.state,
    neighborhood = excluded.neighborhood,
    bio = excluded.bio,
    accepted_species = excluded.accepted_species,
    offers_emergency = excluded.offers_emergency,
    offers_24h = excluded.offers_24h,
    home_visits = excluded.home_visits,
    listing_status = 'active';
end;
$$;

create or replace function public.submit_vet_registration()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  flags text[];
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro de veterinário.';
  end if;

  flags := private.collect_vet_risk_flags(uid);
  if private.hard_vet_registration_flags(flags) then
    update public.profiles
      set vet_registration_status = 'incomplete'
      where id = uid;
    update public.profile_private
      set risk_flags = flags
      where user_id = uid;
    return jsonb_build_object('status', 'incomplete', 'flags', flags);
  end if;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set vet_registration_status = 'pending_review',
        full_name = coalesce(nullif(trim((select vet_legal_name from public.profile_private where user_id = uid)), ''), full_name)
    where id = uid;

  update public.registration_reviews
    set risk_flags = flags
    where user_id = uid and persona = 'vet' and status = 'pending';
  if not found then
    insert into public.registration_reviews (user_id, persona, status, risk_flags)
    values (uid, 'vet', 'pending', flags);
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
  else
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
  end if;
end;
$$;

revoke all on function public.submit_vet_registration() from public;
revoke all on function public.review_registration(uuid, boolean, text) from public;
grant execute on function public.submit_vet_registration() to authenticated;
grant execute on function public.review_registration(uuid, boolean, text) to authenticated;
