-- Validação de cadastro no servidor, proteção de flags e fila de revisão.

create or replace function private.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profile_private_set_updated_at on public.profile_private;
create trigger profile_private_set_updated_at
before update on public.profile_private
for each row execute function private.set_updated_at();

create or replace function private.normalize_digits(p_value text)
returns text
language sql
immutable
as $$
  select regexp_replace(coalesce(p_value, ''), '\D', '', 'g');
$$;

create or replace function private.is_valid_cpf(p_cpf text)
returns boolean
language plpgsql
immutable
as $$
declare
  digits text := private.normalize_digits(p_cpf);
  i integer;
  sum integer;
  rest integer;
  digit integer;
begin
  if digits !~ '^[0-9]{11}$' or digits ~ '^([0-9])\1{10}$' then
    return false;
  end if;

  sum := 0;
  for i in 1..9 loop
    sum := sum + substr(digits, i, 1)::integer * (11 - i);
  end loop;
  rest := (sum * 10) % 11;
  if rest = 10 then rest := 0; end if;
  if rest <> substr(digits, 10, 1)::integer then
    return false;
  end if;

  sum := 0;
  for i in 1..10 loop
    sum := sum + substr(digits, i, 1)::integer * (12 - i);
  end loop;
  rest := (sum * 10) % 11;
  if rest = 10 then rest := 0; end if;
  return rest = substr(digits, 11, 1)::integer;
end;
$$;

create or replace function private.is_adult(p_birth date)
returns boolean
language sql
immutable
as $$
  select p_birth is not null
    and p_birth <= (current_date - interval '18 years')
    and p_birth >= (current_date - interval '120 years');
$$;

create or replace function private.is_valid_br_phone(p_phone text)
returns boolean
language sql
immutable
as $$
  select private.normalize_digits(p_phone) ~ '^[1-9]{2}9?[0-9]{8}$';
$$;

create or replace function private.is_valid_cep(p_cep text)
returns boolean
language sql
immutable
as $$
  select private.normalize_digits(p_cep) ~ '^[0-9]{8}$';
$$;

create or replace function private.looks_like_full_name(p_name text)
returns boolean
language sql
immutable
as $$
  select length(trim(coalesce(p_name, ''))) >= 5
    and trim(p_name) ~ '[[:alpha:]]+[[:space:]]+[[:alpha:]]+'
    and trim(p_name) !~ '[0-9]';
$$;

create or replace function private.is_disposable_email(p_email text)
returns boolean
language sql
immutable
as $$
  select lower(split_part(coalesce(p_email, ''), '@', 2)) in (
    'mailinator.com', '10minutemail.com', 'guerrillamail.com', 'tempmail.com',
    'yopmail.com', 'trashmail.com', 'sharklasers.com', 'getnada.com'
  );
$$;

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
    end if;
  end if;
  return new;
end;
$$;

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
  if not private.is_valid_cep(priv.cep) or length(trim(priv.street)) < 3
     or length(trim(priv.city)) < 2 or priv.state !~ '^[A-Z]{2}$' then
    flags := array_append(flags, 'endereco_incompleto');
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

create or replace function private.hard_registration_flags(p_flags text[])
returns boolean
language sql
immutable
as $$
  select p_flags && array[
    'cadastro_incompleto', 'cpf_invalido', 'menor_de_idade', 'telefone_invalido',
    'endereco_incompleto', 'consentimentos_pendentes', 'documentos_pendentes', 'nome_incompleto'
  ];
$$;
