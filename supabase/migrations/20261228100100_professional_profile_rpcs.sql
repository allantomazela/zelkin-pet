-- Atualização atômica dos perfis de veterinário e dog walker já aprovados.

create or replace function public.update_own_vet_profile(
  p_data jsonb,
  p_crmv_path text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  status_now text;
  old_priv public.profile_private%rowtype;
  next_priv public.profile_private%rowtype;
  flags text[];
  identity_changed boolean;
  review_flags text[];
begin
  if uid is null then
    raise exception 'Faça login para atualizar o perfil.';
  end if;

  select vet_registration_status into status_now from public.profiles where id = uid for update;
  if status_now is distinct from 'approved' then
    raise exception 'Este perfil de veterinário não está aprovado.';
  end if;

  select * into old_priv from public.profile_private where user_id = uid for update;
  next_priv := jsonb_populate_record(old_priv, p_data);

  perform private.set_professional_sync(true);

  update public.profile_private set
    vet_legal_name = trim(coalesce(next_priv.vet_legal_name, '')),
    vet_cpf = nullif(private.normalize_digits(next_priv.vet_cpf), ''),
    vet_crmv_number = private.normalize_digits(next_priv.vet_crmv_number),
    vet_crmv_state = upper(trim(coalesce(next_priv.vet_crmv_state, ''))),
    vet_clinic_name = trim(coalesce(next_priv.vet_clinic_name, '')),
    vet_phone = private.normalize_digits(next_priv.vet_phone),
    vet_whatsapp = private.normalize_digits(next_priv.vet_whatsapp),
    vet_cep = private.normalize_digits(next_priv.vet_cep),
    vet_street = trim(coalesce(next_priv.vet_street, '')),
    vet_address_number = trim(coalesce(next_priv.vet_address_number, '')),
    vet_complement = trim(coalesce(next_priv.vet_complement, '')),
    vet_neighborhood = trim(coalesce(next_priv.vet_neighborhood, '')),
    vet_city = trim(coalesce(next_priv.vet_city, '')),
    vet_state = upper(trim(coalesce(next_priv.vet_state, ''))),
    vet_bio = trim(coalesce(next_priv.vet_bio, '')),
    vet_accepted_species = coalesce(next_priv.vet_accepted_species, '{}'),
    vet_offers_emergency = coalesce(next_priv.vet_offers_emergency, false),
    vet_offers_24h = coalesce(next_priv.vet_offers_24h, false),
    vet_home_visits = coalesce(next_priv.vet_home_visits, false),
    declared_vet_responsibility_at = case when next_priv.declared_vet_responsibility_at is null then null
      else coalesce(old_priv.declared_vet_responsibility_at, now()) end,
    accepted_vet_terms_at = case when next_priv.accepted_vet_terms_at is null then null
      else coalesce(old_priv.accepted_vet_terms_at, now()) end
  where user_id = uid
  returning * into next_priv;

  if p_crmv_path is not null then
    if split_part(p_crmv_path, '/', 1) <> uid::text or not exists (
      select 1 from storage.objects o where o.bucket_id = 'kyc-documents' and o.name = p_crmv_path
    ) then
      raise exception 'Arquivo do CRMV inválido.';
    end if;
    insert into public.profile_documents (user_id, kind, storage_path)
    values (uid, 'crmv_card', p_crmv_path)
    on conflict (user_id, kind) do update set storage_path = excluded.storage_path;
  end if;

  flags := private.collect_vet_risk_flags(uid);
  if private.hard_vet_registration_flags(flags) then
    raise exception 'Revise os dados do cadastro de veterinário.' using detail = array_to_string(flags, ',');
  end if;

  identity_changed := p_crmv_path is not null
    or next_priv.vet_legal_name is distinct from old_priv.vet_legal_name
    or next_priv.vet_cpf is distinct from old_priv.vet_cpf
    or next_priv.vet_crmv_number is distinct from old_priv.vet_crmv_number
    or next_priv.vet_crmv_state is distinct from old_priv.vet_crmv_state;

  review_flags := case when identity_changed then array_append(flags, 'identidade_profissional_alterada') else flags end;

  if identity_changed
     or ('telefone_duplicado' = any (flags) and next_priv.vet_phone is distinct from old_priv.vet_phone) then
    update public.profile_private set risk_flags = review_flags where user_id = uid;
    perform private.queue_professional_review(uid, 'vet', review_flags);
    perform private.set_professional_sync(false);
    return jsonb_build_object('status', 'pending_review', 'flags', review_flags);
  end if;

  update public.veterinarian_listings set
    clinic_name = next_priv.vet_clinic_name,
    phone = next_priv.vet_phone,
    whatsapp = coalesce(nullif(next_priv.vet_whatsapp, ''), next_priv.vet_phone),
    city = next_priv.vet_city,
    state = next_priv.vet_state,
    neighborhood = next_priv.vet_neighborhood,
    bio = next_priv.vet_bio,
    accepted_species = next_priv.vet_accepted_species,
    offers_emergency = next_priv.vet_offers_emergency,
    offers_24h = next_priv.vet_offers_24h,
    home_visits = next_priv.vet_home_visits
  where user_id = uid;

  perform private.set_professional_sync(false);
  return jsonb_build_object('status', 'approved', 'flags', flags);
end;
$$;

create or replace function public.update_own_walker_profile(p_data jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  status_now text;
  old_priv public.profile_private%rowtype;
  next_priv public.profile_private%rowtype;
  flags text[];
begin
  if uid is null then
    raise exception 'Faça login para atualizar o perfil.';
  end if;

  select walker_registration_status into status_now from public.profiles where id = uid for update;
  if status_now is distinct from 'approved' then
    raise exception 'Este perfil de dog walker não está aprovado.';
  end if;

  select * into old_priv from public.profile_private where user_id = uid for update;
  next_priv := jsonb_populate_record(old_priv, p_data);

  perform private.set_professional_sync(true);

  update public.profile_private set
    walker_phone = private.normalize_digits(next_priv.walker_phone),
    walker_whatsapp = private.normalize_digits(next_priv.walker_whatsapp),
    walker_cep = private.normalize_digits(next_priv.walker_cep),
    walker_street = trim(coalesce(next_priv.walker_street, '')),
    walker_address_number = trim(coalesce(next_priv.walker_address_number, '')),
    walker_complement = trim(coalesce(next_priv.walker_complement, '')),
    walker_neighborhood = trim(coalesce(next_priv.walker_neighborhood, '')),
    walker_city = trim(coalesce(next_priv.walker_city, '')),
    walker_state = upper(trim(coalesce(next_priv.walker_state, ''))),
    walker_bio = trim(coalesce(next_priv.walker_bio, '')),
    walker_accepted_sizes = coalesce(next_priv.walker_accepted_sizes, '{}'),
    walker_max_dogs = coalesce(next_priv.walker_max_dogs, 1),
    walker_duration_minutes = coalesce(next_priv.walker_duration_minutes, 30),
    walker_weekdays = coalesce(next_priv.walker_weekdays, false),
    walker_weekends = coalesce(next_priv.walker_weekends, false),
    walker_offers_pickup = coalesce(next_priv.walker_offers_pickup, false),
    declared_walker_responsibility_at = case when next_priv.declared_walker_responsibility_at is null then null
      else coalesce(old_priv.declared_walker_responsibility_at, now()) end,
    accepted_walker_terms_at = case when next_priv.accepted_walker_terms_at is null then null
      else coalesce(old_priv.accepted_walker_terms_at, now()) end
  where user_id = uid
  returning * into next_priv;

  flags := private.collect_walker_risk_flags(uid);
  if private.hard_walker_registration_flags(flags) then
    raise exception 'Revise os dados do cadastro de dog walker.' using detail = array_to_string(flags, ',');
  end if;

  if 'telefone_duplicado' = any (flags) and next_priv.walker_phone is distinct from old_priv.walker_phone then
    update public.profile_private set risk_flags = flags where user_id = uid;
    perform private.queue_professional_review(uid, 'walker', flags);
    perform private.set_professional_sync(false);
    return jsonb_build_object('status', 'pending_review', 'flags', flags);
  end if;

  update public.dog_walker_listings set
    display_name = coalesce(nullif(trim(next_priv.legal_name), ''), display_name),
    phone = next_priv.walker_phone,
    whatsapp = coalesce(nullif(next_priv.walker_whatsapp, ''), next_priv.walker_phone),
    city = next_priv.walker_city,
    state = next_priv.walker_state,
    neighborhood = next_priv.walker_neighborhood,
    bio = next_priv.walker_bio,
    accepted_sizes = next_priv.walker_accepted_sizes,
    max_dogs = next_priv.walker_max_dogs,
    duration_minutes = next_priv.walker_duration_minutes,
    available_weekdays = next_priv.walker_weekdays,
    available_weekends = next_priv.walker_weekends,
    offers_pickup = next_priv.walker_offers_pickup
  where user_id = uid;

  perform private.set_professional_sync(false);
  return jsonb_build_object('status', 'approved', 'flags', flags);
end;
$$;

revoke all on function public.update_own_vet_profile(jsonb, text) from public, anon;
revoke all on function public.update_own_walker_profile(jsonb) from public, anon;
grant execute on function public.update_own_vet_profile(jsonb, text) to authenticated;
grant execute on function public.update_own_walker_profile(jsonb) to authenticated;
