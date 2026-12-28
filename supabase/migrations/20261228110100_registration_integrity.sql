-- Integridade dos cadastros de tutor, anfitrião, veterinário e dog walker.

create or replace function private.guard_private_profile_write()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  prev public.profile_private%rowtype;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.risk_flags := '{}';
    new.created_at := now();
    new.updated_at := now();
  else
    prev := old;
    new.user_id := old.user_id;
    new.risk_flags := old.risk_flags;
    new.created_at := old.created_at;
  end if;

  new.accepted_terms_at := case when new.accepted_terms_at is null then null else coalesce(prev.accepted_terms_at, now()) end;
  new.accepted_privacy_at := case when new.accepted_privacy_at is null then null else coalesce(prev.accepted_privacy_at, now()) end;
  new.declared_truth_at := case when new.declared_truth_at is null then null else coalesce(prev.declared_truth_at, now()) end;
  new.declared_host_responsibility_at := case when new.declared_host_responsibility_at is null then null else coalesce(prev.declared_host_responsibility_at, now()) end;
  new.declared_vet_responsibility_at := case when new.declared_vet_responsibility_at is null then null else coalesce(prev.declared_vet_responsibility_at, now()) end;
  new.accepted_vet_terms_at := case when new.accepted_vet_terms_at is null then null else coalesce(prev.accepted_vet_terms_at, now()) end;
  new.declared_walker_responsibility_at := case when new.declared_walker_responsibility_at is null then null else coalesce(prev.declared_walker_responsibility_at, now()) end;
  new.accepted_walker_terms_at := case when new.accepted_walker_terms_at is null then null else coalesce(prev.accepted_walker_terms_at, now()) end;
  return new;
end;
$$;

drop trigger if exists profile_private_guard_write on public.profile_private;
create trigger profile_private_guard_write
before insert or update on public.profile_private
for each row execute function private.guard_private_profile_write();

create or replace function private.collect_host_risk_flags(p_user_id uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  priv public.profile_private%rowtype;
  flags text[] := private.collect_tutor_risk_flags(p_user_id);
begin
  select * into priv from public.profile_private where user_id = p_user_id;

  if priv.user_id is null
     or not private.is_valid_br_phone(priv.host_phone)
     or not private.is_valid_cep(priv.host_cep)
     or length(trim(coalesce(priv.host_street, ''))) < 3
     or length(trim(coalesce(priv.host_address_number, ''))) < 1
     or length(trim(coalesce(priv.host_neighborhood, ''))) < 2
     or length(trim(coalesce(priv.host_city, ''))) < 2
     or coalesce(priv.host_state, '') !~ '^[A-Z]{2}$' then
    flags := array_append(flags, 'endereco_anfitriao_incompleto');
  end if;
  if length(trim(coalesce(priv.host_emergency_name, ''))) < 3 or not private.is_valid_br_phone(priv.host_emergency_phone) then
    flags := array_append(flags, 'emergencia_incompleta');
  end if;
  if length(trim(coalesce(priv.house_rules, ''))) < 20 then
    flags := array_append(flags, 'regras_incompletas');
  end if;
  if priv.declared_host_responsibility_at is null then
    flags := array_append(flags, 'declaracao_anfitriao_pendente');
  end if;
  if not private.is_valid_pix_key(priv.pix_key_type, priv.pix_key) then
    flags := array_append(flags, 'pix_incompleto');
  end if;
  if not exists (
    select 1 from public.profile_documents d where d.user_id = p_user_id and d.kind = 'proof_of_address'
  ) then
    flags := array_append(flags, 'comprovante_pendente');
  end if;
  return flags;
end;
$$;

create or replace function private.hard_host_registration_flags(p_flags text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select private.hard_registration_flags(p_flags) or p_flags && array[
    'endereco_anfitriao_incompleto', 'emergencia_incompleta', 'regras_incompletas',
    'declaracao_anfitriao_pendente', 'pix_incompleto', 'comprovante_pendente'
  ];
$$;

-- Alertas já aceitos pela administração não reabrem a análise.
create or replace function private.unreviewed_flags(p_user_id uuid, p_persona text, p_flags text[])
returns text[]
language sql
stable
security definer
set search_path = public
as $$
  with accepted as (
    select distinct on (r.persona) r.risk_flags
    from public.registration_reviews r
    where r.user_id = p_user_id
      and r.status = 'approved'
      and (r.persona = p_persona or (p_persona = 'host' and r.persona = 'tutor'))
    order by r.persona, r.reviewed_at desc nulls last
  )
  select coalesce(array(
    select flag from unnest(p_flags) flag
    where not exists (select 1 from accepted a where flag = any (a.risk_flags))
  ), '{}');
$$;

create or replace function private.was_rejected(p_user_id uuid, p_persona text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select r.status = 'rejected' from public.registration_reviews r
    where r.user_id = p_user_id and r.persona = p_persona and r.status <> 'pending'
    order by r.reviewed_at desc nulls last, r.created_at desc
    limit 1
  ), false);
$$;

create or replace function private.queue_registration_review(p_user_id uuid, p_persona text, p_flags text[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.registration_reviews (user_id, persona, status, risk_flags)
  values (p_user_id, p_persona, 'pending', p_flags)
  on conflict (user_id, persona) where status = 'pending'
  do update set risk_flags = excluded.risk_flags;
end;
$$;
