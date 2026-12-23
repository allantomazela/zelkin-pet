-- RPCs de envio e revisão do cadastro.

create or replace function public.submit_tutor_registration()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  flags text[];
  next_status text;
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro.';
  end if;

  flags := private.collect_tutor_risk_flags(uid);
  if private.hard_registration_flags(flags) then
    update public.profiles
      set tutor_registration_status = 'incomplete'
      where id = uid;
    update public.profile_private
      set risk_flags = flags
      where user_id = uid;
    return jsonb_build_object('status', 'incomplete', 'flags', flags);
  end if;

  next_status := case when coalesce(array_length(flags, 1), 0) > 0 then 'pending_review' else 'approved' end;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set tutor_registration_status = next_status,
        full_name = coalesce(nullif(trim((select legal_name from public.profile_private where user_id = uid)), ''), full_name)
    where id = uid;

  if next_status = 'pending_review' then
    insert into public.registration_reviews (user_id, persona, status, risk_flags)
    values (uid, 'tutor', 'pending', flags);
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
  priv public.profile_private%rowtype;
  flags text[] := '{}';
  next_status text;
  tutor_status text;
begin
  if uid is null then
    raise exception 'Faça login para enviar o cadastro de anfitrião.';
  end if;

  select tutor_registration_status into tutor_status from public.profiles where id = uid;
  if tutor_status is distinct from 'approved' then
    raise exception 'Conclua e aprove o cadastro de tutor antes de se tornar anfitrião.';
  end if;

  select * into priv from public.profile_private where user_id = uid;
  flags := private.collect_tutor_risk_flags(uid);

  if priv.user_id is null
     or not private.is_valid_br_phone(priv.host_phone)
     or not private.is_valid_cep(priv.host_cep)
     or length(trim(priv.host_street)) < 3
     or length(trim(priv.host_city)) < 2
     or priv.host_state !~ '^[A-Z]{2}$' then
    flags := array_append(flags, 'endereco_anfitriao_incompleto');
  end if;
  if length(trim(priv.host_emergency_name)) < 3 or not private.is_valid_br_phone(priv.host_emergency_phone) then
    flags := array_append(flags, 'emergencia_incompleta');
  end if;
  if length(trim(priv.house_rules)) < 20 then
    flags := array_append(flags, 'regras_incompletas');
  end if;
  if priv.declared_host_responsibility_at is null then
    flags := array_append(flags, 'declaracao_anfitriao_pendente');
  end if;
  if priv.pix_key_type is null or length(trim(priv.pix_key)) < 5 then
    flags := array_append(flags, 'pix_incompleto');
  end if;
  if not exists (
    select 1 from public.profile_documents d where d.user_id = uid and d.kind = 'proof_of_address'
  ) then
    flags := array_append(flags, 'comprovante_pendente');
  end if;

  if flags && array[
    'endereco_anfitriao_incompleto', 'emergencia_incompleta', 'regras_incompletas',
    'declaracao_anfitriao_pendente', 'pix_incompleto', 'comprovante_pendente'
  ] or private.hard_registration_flags(flags) then
    update public.profiles set host_registration_status = 'incomplete' where id = uid;
    update public.profile_private set risk_flags = flags where user_id = uid;
    return jsonb_build_object('status', 'incomplete', 'flags', flags);
  end if;

  next_status := case when coalesce(array_length(flags, 1), 0) > 0 then 'pending_review' else 'approved' end;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set host_registration_status = next_status,
        can_host = (next_status = 'approved')
    where id = uid;

  if next_status = 'pending_review' then
    insert into public.registration_reviews (user_id, persona, status, risk_flags)
    values (uid, 'host', 'pending', flags);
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
  else
    update public.profiles
      set host_registration_status = case when p_approve then 'approved' else 'rejected' end,
          can_host = p_approve
      where id = review.user_id;
  end if;
end;
$$;

revoke all on function public.submit_tutor_registration() from public;
revoke all on function public.submit_host_registration() from public;
revoke all on function public.review_registration(uuid, boolean, text) from public;
grant execute on function public.submit_tutor_registration() to authenticated;
grant execute on function public.submit_host_registration() to authenticated;
grant execute on function public.review_registration(uuid, boolean, text) to authenticated;
