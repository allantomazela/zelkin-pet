-- Completa o cadastro: gatilhos, travas de uso e políticas de RLS.

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_email text := lower(coalesce(new.email, ''));
  bootstrap_admin boolean := exists (
    select 1 from private.bootstrap_admins a where a.email = user_email
  );
begin
  insert into public.profiles (
    id, email, full_name, avatar_url, is_admin, tutor_registration_status, host_registration_status
  )
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'tutor'), '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', ''),
    bootstrap_admin,
    case when bootstrap_admin then 'approved' else 'incomplete' end,
    'not_started'
  );

  insert into public.profile_private (user_id, legal_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

insert into public.profile_private (user_id, legal_name, phone)
select p.id, p.full_name, p.phone
from public.profiles p
on conflict (user_id) do nothing;

update public.profiles
set tutor_registration_status = 'approved'
where is_admin = true
  and tutor_registration_status is distinct from 'approved';

create unique index if not exists registration_reviews_one_pending_idx
  on public.registration_reviews (user_id, persona)
  where status = 'pending';

create or replace function private.protect_private_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tutor_status text;
  host_status text;
begin
  if private.is_admin() then
    return new;
  end if;

  select tutor_registration_status, host_registration_status
    into tutor_status, host_status
  from public.profiles
  where id = new.user_id;

  if tutor_status in ('approved', 'pending_review') then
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

  if host_status in ('approved', 'pending_review') then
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

  return new;
end;
$$;

drop trigger if exists profile_private_protect_locked on public.profile_private;
create trigger profile_private_protect_locked
before update on public.profile_private
for each row execute function private.protect_private_profile();

create or replace function private.protect_kyc_documents()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tutor_status text;
  host_status text;
  target_user uuid := coalesce(new.user_id, old.user_id);
  target_kind text := coalesce(new.kind, old.kind);
begin
  if private.is_admin() then
    return coalesce(new, old);
  end if;

  select tutor_registration_status, host_registration_status
    into tutor_status, host_status
  from public.profiles
  where id = target_user;

  if target_kind in ('id_front', 'selfie') and tutor_status in ('approved', 'pending_review') then
    raise exception 'Os documentos de identidade ficam bloqueados após o envio para análise.';
  end if;
  if target_kind = 'proof_of_address' and host_status in ('approved', 'pending_review') then
    raise exception 'O comprovante de endereço fica bloqueado após o envio para análise.';
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists profile_documents_protect_locked on public.profile_documents;
create trigger profile_documents_protect_locked
before insert or update or delete on public.profile_documents
for each row execute function private.protect_kyc_documents();

create or replace function private.collect_tutor_risk_flags(p_user_id uuid)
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
  if not private.looks_like_full_name(priv.legal_name) then
    flags := array_append(flags, 'nome_incompleto');
  end if;
  if not private.is_valid_cpf(priv.cpf) then
    flags := array_append(flags, 'cpf_invalido');
  end if;
  if not private.is_adult(priv.birth_date) then
    flags := array_append(flags, 'menor_de_idade');
  end if;
  if not private.is_valid_br_phone(priv.phone) then
    flags := array_append(flags, 'telefone_invalido');
  end if;
  if not private.is_valid_cep(priv.cep)
     or length(trim(priv.street)) < 3
     or length(trim(priv.address_number)) < 1
     or length(trim(priv.neighborhood)) < 2
     or length(trim(priv.city)) < 2
     or priv.state !~ '^[A-Z]{2}$' then
    flags := array_append(flags, 'endereco_incompleto');
  end if;
  if priv.id_document_type is null then
    flags := array_append(flags, 'documentos_pendentes');
  end if;
  if private.is_disposable_email(profile.email) then
    flags := array_append(flags, 'email_descartavel');
  end if;
  if priv.accepted_terms_at is null or priv.accepted_privacy_at is null or priv.declared_truth_at is null then
    flags := array_append(flags, 'consentimentos_pendentes');
  end if;
  if not exists (
    select 1 from public.profile_documents d where d.user_id = p_user_id and d.kind = 'id_front'
  ) or not exists (
    select 1 from public.profile_documents d where d.user_id = p_user_id and d.kind = 'selfie'
  ) then
    flags := array_append(flags, 'documentos_pendentes');
  end if;

  phone_digits := private.normalize_digits(priv.phone);
  if phone_digits <> '' and exists (
    select 1 from public.profile_private other
    where other.user_id <> p_user_id
      and private.normalize_digits(other.phone) = phone_digits
  ) then
    flags := array_append(flags, 'telefone_duplicado');
  end if;

  return flags;
end;
$$;

create or replace function private.is_valid_pix_key(p_type text, p_key text)
returns boolean
language plpgsql
immutable
as $$
declare
  digits text := private.normalize_digits(p_key);
begin
  if p_type = 'cpf' then
    return private.is_valid_cpf(p_key);
  end if;
  if p_type = 'email' then
    return position('@' in coalesce(p_key, '')) > 1;
  end if;
  if p_type = 'phone' then
    return private.is_valid_br_phone(p_key);
  end if;
  if p_type = 'random' then
    return length(trim(coalesce(p_key, ''))) >= 32;
  end if;
  return false;
end;
$$;
