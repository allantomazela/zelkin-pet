-- Reenvios de cadastro profissional: republica dados novos e impede reenviar um perfil já aprovado.

create or replace function public.submit_walker_registration()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  flags text[];
  next_status text;
  tutor_status text;
  walker_status text;
  is_admin boolean;
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro de dog walker.';
  end if;

  select tutor_registration_status, walker_registration_status, is_admin
    into tutor_status, walker_status, is_admin
  from public.profiles
  where id = uid
  for update;
  if not coalesce(is_admin, false) and tutor_status is distinct from 'approved' then
    raise exception 'Conclua e aprove o cadastro de identidade antes de se tornar dog walker.';
  end if;
  if walker_status = 'approved' then
    raise exception 'Este cadastro de dog walker já está aprovado. Edite os dados em Meu perfil.';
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

  next_status := case when coalesce(array_length(flags, 1), 0) > 0 then 'pending_review' else 'approved' end;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set walker_registration_status = next_status
    where id = uid;

  if next_status = 'approved' then
    -- Um anúncio anterior precisa receber os dados corrigidos no reenvio.
    perform private.set_professional_sync(true);
    perform private.publish_dog_walker_listing(uid);
    perform private.set_professional_sync(false);
  else
    update public.registration_reviews
      set risk_flags = flags
      where user_id = uid and persona = 'walker' and status = 'pending';
    if not found then
      insert into public.registration_reviews (user_id, persona, status, risk_flags)
      values (uid, 'walker', 'pending', flags);
    end if;
  end if;

  return jsonb_build_object('status', next_status, 'flags', flags);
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
  vet_status text;
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro de veterinário.';
  end if;

  select vet_registration_status into vet_status from public.profiles where id = uid for update;
  if vet_status = 'approved' then
    raise exception 'Este cadastro de veterinário já está aprovado. Edite os dados em Meu perfil.';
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
