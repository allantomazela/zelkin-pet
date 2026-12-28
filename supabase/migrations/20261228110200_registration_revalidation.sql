-- Revalida cadastros aprovados no próprio banco e impede contornar análises pendentes ou recusas.

create or replace function private.revalidate_approved_registration(p_user_id uuid, p_persona text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  flags text[];
  pending text[];
begin
  if p_persona = 'tutor' then
    flags := private.collect_tutor_risk_flags(p_user_id);
    if private.hard_registration_flags(flags) then
      raise exception 'Revise os dados do cadastro.' using detail = array_to_string(flags, ',');
    end if;
  else
      flags := private.collect_host_risk_flags(p_user_id);
      if private.hard_host_registration_flags(flags) then
        raise exception 'Revise os dados do cadastro de anfitrião.' using detail = array_to_string(flags, ',');
      end if;
  end if;

  pending := private.unreviewed_flags(p_user_id, p_persona, flags);
  if cardinality(pending) = 0 then
    return;
  end if;

  update public.profile_private set risk_flags = flags where user_id = p_user_id;
  if p_persona = 'tutor' then
    update public.profiles set tutor_registration_status = 'pending_review' where id = p_user_id;
  else
    update public.profiles set host_registration_status = 'pending_review', can_host = false where id = p_user_id;
  end if;
  perform private.queue_registration_review(p_user_id, p_persona, flags);
end;
$$;

create or replace function private.revalidate_private_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  profile public.profiles%rowtype;
  tutor_changed boolean;
  host_changed boolean;
begin
  if auth.uid() is null then
    return null;
  end if;
  select * into profile from public.profiles where id = new.user_id;
  if profile.id is null or profile.is_admin then
    return null;
  end if;

  if tg_op = 'INSERT' then
    tutor_changed := true;
    host_changed := true;
  else
  tutor_changed := row(
    new.legal_name, new.cpf, new.birth_date, new.phone, new.cep, new.street, new.address_number,
    new.complement, new.neighborhood, new.city, new.state, new.id_document_type,
    new.accepted_terms_at is null, new.accepted_privacy_at is null, new.declared_truth_at is null
  ) is distinct from row(
    old.legal_name, old.cpf, old.birth_date, old.phone, old.cep, old.street, old.address_number,
    old.complement, old.neighborhood, old.city, old.state, old.id_document_type,
    old.accepted_terms_at is null, old.accepted_privacy_at is null, old.declared_truth_at is null
  );
  host_changed := row(
    new.host_phone, new.host_cep, new.host_street, new.host_address_number, new.host_complement,
    new.host_neighborhood, new.host_city, new.host_state, new.host_emergency_name,
    new.host_emergency_phone, new.host_emergency_relation, new.house_rules, new.pix_key_type,
    new.pix_key, new.declared_host_responsibility_at is null
  ) is distinct from row(
    old.host_phone, old.host_cep, old.host_street, old.host_address_number, old.host_complement,
    old.host_neighborhood, old.host_city, old.host_state, old.host_emergency_name,
    old.host_emergency_phone, old.host_emergency_relation, old.house_rules, old.pix_key_type,
    old.pix_key, old.declared_host_responsibility_at is null
  );
  end if;

  if tutor_changed and profile.tutor_registration_status = 'approved' then
    perform private.revalidate_approved_registration(new.user_id, 'tutor');
    update public.dog_walker_listings l
      set display_name = coalesce(nullif(trim(new.legal_name), ''), l.display_name)
      from public.profiles p
      where l.user_id = new.user_id and p.id = new.user_id
        and p.tutor_registration_status = 'approved'
        and l.display_name is distinct from trim(new.legal_name);
  end if;
  if host_changed and profile.host_registration_status = 'approved' then
    perform private.revalidate_approved_registration(new.user_id, 'host');
  end if;
  return null;
end;
$$;

drop trigger if exists profile_private_revalidate on public.profile_private;
create trigger profile_private_revalidate
after insert or update on public.profile_private
for each row execute function private.revalidate_private_profile();

-- Documentos de identidade precisam ser arquivos reais da própria conta.
create or replace function private.protect_kyc_documents()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  profile public.profiles%rowtype;
  target_user uuid := coalesce(new.user_id, old.user_id);
  target_kind text := case when tg_op = 'INSERT' then new.kind else old.kind end;
begin
  if auth.uid() is null then
    return coalesce(new, old);
  end if;

  if tg_op = 'UPDATE' and (new.user_id <> old.user_id or new.kind <> old.kind or new.id <> old.id) then
    raise exception 'Não é possível mover um documento de cadastro.';
  end if;

  if tg_op <> 'DELETE' and (tg_op = 'INSERT' or new.storage_path is distinct from old.storage_path) then
    if split_part(new.storage_path, '/', 1) <> new.user_id::text or not exists (
      select 1 from storage.objects o where o.bucket_id = 'kyc-documents' and o.name = new.storage_path
    ) then
      raise exception 'Arquivo de documento inválido.';
    end if;
    new.created_at := now();
  elsif tg_op = 'UPDATE' then
    new.created_at := old.created_at;
  end if;

  if private.is_admin() then
    return coalesce(new, old);
  end if;

  select * into profile from public.profiles where id = target_user;
  if target_kind in ('id_front', 'selfie') and profile.tutor_registration_status = 'pending_review' then
    raise exception 'Os documentos de identidade ficam bloqueados enquanto o cadastro estiver em análise.';
  end if;
  if target_kind = 'proof_of_address' and profile.host_registration_status = 'pending_review' then
    raise exception 'O comprovante de endereço fica bloqueado enquanto o cadastro estiver em análise.';
  end if;
  if target_kind = 'crmv_card' and profile.vet_registration_status = 'pending_review' then
    raise exception 'A carteira do CRMV fica bloqueada enquanto o cadastro estiver em análise.';
  end if;
  if tg_op = 'DELETE' and (
    (target_kind in ('id_front', 'selfie') and profile.tutor_registration_status = 'approved')
    or (target_kind = 'proof_of_address' and profile.host_registration_status = 'approved')
  ) then
    raise exception 'Substitua o documento em vez de removê-lo.';
  end if;

  return coalesce(new, old);
end;
$$;

-- Quando um cadastro deixa de estar aprovado, as publicações dependentes saem do ar.
create or replace function private.suspend_unapproved_personas()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_admin then
    return null;
  end if;

  if new.tutor_registration_status <> 'approved' or new.host_registration_status <> 'approved' or not new.can_host then
    update public.listings set status = 'paused' where host_id = new.id and status = 'active';
  end if;
  if new.vet_registration_status <> 'approved' then
    update public.veterinarian_listings set listing_status = 'paused'
    where user_id = new.id and listing_status = 'active';
  end if;
  if new.tutor_registration_status <> 'approved' or new.walker_registration_status <> 'approved' then
    update public.dog_walker_listings set listing_status = 'paused'
    where user_id = new.id and listing_status = 'active';
    update public.dog_walker_presence set is_available = false, updated_at = now()
    where user_id = new.id and is_available;
  end if;
  return null;
end;
$$;

drop trigger if exists profiles_suspend_unapproved on public.profiles;
create trigger profiles_suspend_unapproved
after update of tutor_registration_status, host_registration_status, vet_registration_status,
  walker_registration_status, can_host on public.profiles
for each row execute function private.suspend_unapproved_personas();
