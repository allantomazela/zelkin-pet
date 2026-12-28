-- Envio e revisão de cadastros com bloqueio de análises pendentes e recusas anteriores.

create or replace function public.submit_tutor_registration()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  current_status text;
  flags text[];
  next_status text;
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro.';
  end if;

  select tutor_registration_status into current_status from public.profiles where id = uid for update;
  if current_status = 'pending_review' then
    return jsonb_build_object('status', 'pending_review', 'flags', coalesce((
      select r.risk_flags from public.registration_reviews r
      where r.user_id = uid and r.persona = 'tutor' and r.status = 'pending'
    ), '{}'));
  end if;

  flags := private.collect_tutor_risk_flags(uid);
  if private.hard_registration_flags(flags) then
    update public.profiles set tutor_registration_status = 'incomplete' where id = uid;
    update public.profile_private set risk_flags = flags where user_id = uid;
    return jsonb_build_object('status', 'incomplete', 'flags', flags);
  end if;

  if current_status = 'approved' then
    next_status := case when cardinality(private.unreviewed_flags(uid, 'tutor', flags)) > 0
      then 'pending_review' else 'approved' end;
  elsif private.was_rejected(uid, 'tutor') then
    flags := array_append(flags, 'cadastro_recusado_anteriormente');
    next_status := 'pending_review';
  else
    next_status := case when cardinality(flags) > 0 then 'pending_review' else 'approved' end;
  end if;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set tutor_registration_status = next_status,
        full_name = case when current_status = 'approved' then full_name
          else coalesce(nullif(trim((select legal_name from public.profile_private where user_id = uid)), ''), full_name) end
    where id = uid;

  if next_status = 'pending_review' then
    perform private.queue_registration_review(uid, 'tutor', flags);
  end if;
  return jsonb_build_object('status', next_status, 'flags', flags);
end;
$$;

create or replace function public.submit_host_registration()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  tutor_status text;
  current_status text;
  flags text[];
  next_status text;
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro de anfitrião.';
  end if;

  select tutor_registration_status, host_registration_status into tutor_status, current_status
  from public.profiles where id = uid for update;
  if tutor_status is distinct from 'approved' then
    raise exception 'Conclua e aprove o cadastro de tutor antes de se tornar anfitrião.';
  end if;
  if current_status = 'pending_review' then
    return jsonb_build_object('status', 'pending_review', 'flags', coalesce((
      select r.risk_flags from public.registration_reviews r
      where r.user_id = uid and r.persona = 'host' and r.status = 'pending'
    ), '{}'));
  end if;

  flags := private.collect_host_risk_flags(uid);
  if private.hard_host_registration_flags(flags) then
    update public.profiles set host_registration_status = 'incomplete', can_host = false where id = uid;
    update public.profile_private set risk_flags = flags where user_id = uid;
    return jsonb_build_object('status', 'incomplete', 'flags', flags);
  end if;

  if current_status <> 'approved' and private.was_rejected(uid, 'host') then
    flags := array_append(flags, 'cadastro_recusado_anteriormente');
    next_status := 'pending_review';
  else
    next_status := case when cardinality(private.unreviewed_flags(uid, 'host', flags)) > 0
      then 'pending_review' else 'approved' end;
  end if;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set host_registration_status = next_status, can_host = (next_status = 'approved')
    where id = uid;

  if next_status = 'pending_review' then
    perform private.queue_registration_review(uid, 'host', flags);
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
  if vet_status = 'pending_review' then
    return jsonb_build_object('status', 'pending_review', 'flags', coalesce((
      select r.risk_flags from public.registration_reviews r
      where r.user_id = uid and r.persona = 'vet' and r.status = 'pending'
    ), '{}'));
  end if;

  flags := private.collect_vet_risk_flags(uid);
  if private.hard_vet_registration_flags(flags) then
    update public.profiles set vet_registration_status = 'incomplete' where id = uid;
    update public.profile_private set risk_flags = flags where user_id = uid;
    return jsonb_build_object('status', 'incomplete', 'flags', flags);
  end if;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set vet_registration_status = 'pending_review',
        full_name = coalesce(nullif(trim((select vet_legal_name from public.profile_private where user_id = uid)), ''), full_name)
    where id = uid;
  perform private.queue_registration_review(uid, 'vet', flags);
  return jsonb_build_object('status', 'pending_review', 'flags', flags);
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
  next_status text;
  tutor_status text;
  walker_status text;
  admin_user boolean;
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro de dog walker.';
  end if;

  select tutor_registration_status, walker_registration_status, is_admin
    into tutor_status, walker_status, admin_user
  from public.profiles where id = uid for update;
  if not coalesce(admin_user, false) and tutor_status is distinct from 'approved' then
    raise exception 'Conclua e aprove o cadastro de identidade antes de se tornar dog walker.';
  end if;
  if walker_status = 'approved' then
    raise exception 'Este cadastro de dog walker já está aprovado. Edite os dados em Meu perfil.';
  end if;
  if walker_status = 'pending_review' then
    return jsonb_build_object('status', 'pending_review', 'flags', coalesce((
      select r.risk_flags from public.registration_reviews r
      where r.user_id = uid and r.persona = 'walker' and r.status = 'pending'
    ), '{}'));
  end if;

  flags := private.collect_walker_risk_flags(uid);
  if private.hard_walker_registration_flags(flags) then
    update public.profiles set walker_registration_status = 'incomplete' where id = uid;
    update public.profile_private set risk_flags = flags where user_id = uid;
    return jsonb_build_object('status', 'incomplete', 'flags', flags);
  end if;

  if private.was_rejected(uid, 'walker') then
    flags := array_append(flags, 'cadastro_recusado_anteriormente');
  end if;
  next_status := case when cardinality(flags) > 0 then 'pending_review' else 'approved' end;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles set walker_registration_status = next_status where id = uid;

  if next_status = 'approved' then
    perform private.publish_dog_walker_listing(uid);
  else
    perform private.queue_registration_review(uid, 'walker', flags);
  end if;
  return jsonb_build_object('status', next_status, 'flags', flags);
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
  profile public.profiles%rowtype;
  flags text[];
  invalid boolean;
begin
  if not private.is_admin() then
    raise exception 'Apenas a administração pode revisar cadastros.';
  end if;

  select * into review from public.registration_reviews where id = p_review_id for update;
  if review.id is null or review.status <> 'pending' then
    raise exception 'Revisão não encontrada ou já concluída.';
  end if;
  select * into profile from public.profiles where id = review.user_id for update;

  if p_approve then
    if review.persona in ('host', 'walker') and not profile.is_admin
       and profile.tutor_registration_status <> 'approved' then
      raise exception 'Aprove antes o cadastro de identidade desta pessoa.';
    end if;
    if review.persona = 'tutor' then
      flags := private.collect_tutor_risk_flags(review.user_id);
      invalid := private.hard_registration_flags(flags);
    elsif review.persona = 'host' then
      flags := private.collect_host_risk_flags(review.user_id);
      invalid := private.hard_host_registration_flags(flags);
    elsif review.persona = 'vet' then
      flags := private.collect_vet_risk_flags(review.user_id);
      invalid := private.hard_vet_registration_flags(flags);
    else
      flags := private.collect_walker_risk_flags(review.user_id);
      invalid := private.hard_walker_registration_flags(flags);
    end if;
    if invalid then
      raise exception 'O cadastro tem dados obrigatórios inválidos.' using detail = array_to_string(flags, ',');
    end if;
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
    if p_approve then
      update public.dog_walker_listings l
        set display_name = coalesce(nullif(trim(pp.legal_name), ''), l.display_name)
        from public.profile_private pp
        where l.user_id = review.user_id and pp.user_id = review.user_id;
    end if;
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
      update public.veterinarian_listings set listing_status = 'paused' where user_id = review.user_id;
    end if;
  elsif review.persona = 'walker' then
    update public.profiles
      set walker_registration_status = case when p_approve then 'approved' else 'rejected' end
      where id = review.user_id;
    if p_approve then
      perform private.publish_dog_walker_listing(review.user_id);
    else
      update public.dog_walker_listings set listing_status = 'paused' where user_id = review.user_id;
    end if;
  end if;
end;
$$;
