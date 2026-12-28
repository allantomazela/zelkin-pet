-- Dog walker com identidade já aprovada é validado pelas regras do sistema.
-- Sem inconsistência, o perfil é publicado na hora. Só casos de risco ficam em análise.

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

  next_status := case when coalesce(array_length(flags, 1), 0) > 0 then 'pending_review' else 'approved' end;

  update public.profile_private set risk_flags = flags where user_id = uid;
  update public.profiles
    set walker_registration_status = next_status
    where id = uid;

  if next_status = 'approved' then
    perform private.publish_dog_walker_listing(uid);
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

revoke all on function public.submit_walker_registration() from public;
grant execute on function public.submit_walker_registration() to authenticated;
