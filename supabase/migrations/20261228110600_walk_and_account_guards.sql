-- Passeios e criação de conta com verificações adicionais.

CREATE OR REPLACE FUNCTION public.request_dog_walk(p_pet_id uuid, p_latitude double precision, p_longitude double precision, p_walker_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  uid uuid := auth.uid();
  tutor_status text;
  pet_owner uuid;
  pet_species text;
  pet_size text;
  pet_name text;
  tutor_name text;
  tutor_phone text;
  request_id uuid;
  open_request uuid;
  pending_request uuid;
begin
  if uid is null then
    raise exception 'Faça login para pedir um passeio.';
  end if;

  select tutor_registration_status, full_name, phone
    into tutor_status, tutor_name, tutor_phone
  from public.profiles
  where id = uid
  for update;
  -- O contato do tutor só é liberado quando o dog walker aceita o passeio.
  tutor_phone := '';

  if tutor_status is distinct from 'approved' then
    raise exception 'Conclua o cadastro de tutor para pedir um passeio.';
  end if;

  if p_latitude is null or p_longitude is null
     or p_latitude < -90 or p_latitude > 90
     or p_longitude < -180 or p_longitude > 180 then
    raise exception 'Ative a localização para pedir um passeio.';
  end if;

  select owner_id, species, size, name
    into pet_owner, pet_species, pet_size, pet_name
  from public.pets
  where id = p_pet_id;

  if pet_owner is distinct from uid then
    raise exception 'Escolha um pet da sua conta.';
  end if;
  if pet_species is distinct from 'cachorro' then
    raise exception 'O passeio está disponível para cães.';
  end if;

  for pending_request in
    select id
    from public.dog_walker_requests
    where tutor_id = uid
      and status = 'pending'
  loop
    perform private.advance_pending_dog_walk_request(pending_request);
  end loop;

  select id into open_request
  from public.dog_walker_requests
  where tutor_id = uid
    and status in ('pending', 'accepted', 'en_route', 'in_progress')
  limit 1;

  if open_request is not null then
    raise exception 'Você já tem um passeio em andamento.';
  end if;

  insert into public.dog_walker_requests (
    tutor_id, pet_id, pet_name, pet_size, tutor_name, tutor_phone,
    tutor_latitude, tutor_longitude, status, expires_at
  )
  values (
    uid, p_pet_id, pet_name, pet_size, coalesce(nullif(trim(tutor_name), ''), 'Tutor'),
    coalesce(tutor_phone, ''),
    round(p_latitude::numeric, 3),
    round(p_longitude::numeric, 3),
    'pending',
    now() + interval '45 seconds'
  )
  returning id into request_id;

  perform private.offer_dog_walk_request(request_id, p_walker_id);
  return request_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.respond_dog_walk_request(p_request_id uuid, p_accept boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  uid uuid := auth.uid();
  req public.dog_walker_requests%rowtype;
begin
  if uid is null then
    raise exception 'Faça login para responder o pedido.';
  end if;

  select * into req from public.dog_walker_requests where id = p_request_id for update;
  if req.id is null or req.walker_id is distinct from uid then
    raise exception 'Este pedido não está disponível para você.';
  end if;
  if req.status is distinct from 'pending' then
    raise exception 'Este pedido já foi respondido.';
  end if;

  if private.dog_walk_search_deadline(req.created_at) <= now() then
    perform private.expire_dog_walk_request(p_request_id);
    return;
  end if;

  if req.expires_at <= now() then
    perform private.advance_pending_dog_walk_request(p_request_id);
    return;
  end if;

  if p_accept then
    perform 1 from public.profiles p
    where p.id = uid
      and p.walker_registration_status = 'approved'
      and (p.is_admin or p.tutor_registration_status = 'approved')
    for update;
    if not found then
      raise exception 'Somente dog walker aprovado pode aceitar passeios.';
    end if;
    if private.has_live_dog_walk(uid) then
      raise exception 'Conclua o passeio em andamento antes de aceitar outro.';
    end if;

    update public.dog_walker_requests
    set status = 'accepted',
        tutor_phone = coalesce((select pp.phone from public.profile_private pp where pp.user_id = req.tutor_id), ''),
        responded_at = now(),
        updated_at = now()
    where id = p_request_id;

    update public.dog_walker_presence
    set is_available = false,
        updated_at = now()
    where user_id = uid;
    return;
  end if;

  update public.dog_walker_requests
  set declined_walker_ids = array_append(declined_walker_ids, uid),
      updated_at = now()
  where id = p_request_id;
  perform private.offer_dog_walk_request(p_request_id, null);
end;
$function$;

CREATE OR REPLACE FUNCTION public.upsert_own_walker_presence(p_latitude double precision, p_longitude double precision, p_available boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  uid uuid := auth.uid();
  walker_status text;
  listing_status text;
begin
  if uid is null then
    raise exception 'Faça login para compartilhar a disponibilidade.';
  end if;

  select walker_registration_status into walker_status
  from public.profiles
  where id = uid;

  if walker_status is distinct from 'approved' or not exists (
    select 1 from public.profiles p
    where p.id = uid and (p.is_admin or p.tutor_registration_status = 'approved')
  ) then
    raise exception 'Somente dog walker aprovado pode ficar disponível no mapa.';
  end if;

  select dog_walker_listings.listing_status into listing_status
  from public.dog_walker_listings
  where user_id = uid;

  if listing_status is null then
    raise exception 'Publique o perfil de dog walker antes de ficar disponível.';
  end if;

  if p_available and listing_status is distinct from 'active' then
    raise exception 'Reative a publicação do perfil para aparecer no mapa.';
  end if;

  if not coalesce(p_available, false) then
    update public.dog_walker_presence
    set is_available = false,
        updated_at = now()
    where user_id = uid;
    return;
  end if;

  if private.has_live_dog_walk(uid) then
    raise exception 'Conclua o passeio em andamento antes de ficar disponível.';
  end if;

  if p_latitude is null or p_longitude is null
     or p_latitude < -90 or p_latitude > 90
     or p_longitude < -180 or p_longitude > 180 then
    raise exception 'Localização inválida.';
  end if;

  insert into public.dog_walker_presence (user_id, latitude, longitude, is_available, updated_at)
  values (
    uid,
    round(p_latitude::numeric, 3),
    round(p_longitude::numeric, 3),
    coalesce(p_available, false),
    now()
  )
  on conflict (user_id) do update set
    latitude = excluded.latitude,
    longitude = excluded.longitude,
    is_available = excluded.is_available,
    updated_at = now();
end;
$function$;

CREATE OR REPLACE FUNCTION private.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  user_email text := lower(coalesce(new.email, ''));
  bootstrap_admin boolean := new.email_confirmed_at is not null and exists (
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
$function$;

create or replace function private.sync_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = coalesce(new.email, '') where id = new.id;
  end if;
  if old.email_confirmed_at is null and new.email_confirmed_at is not null and exists (
    select 1 from private.bootstrap_admins a where a.email = lower(coalesce(new.email, ''))
  ) then
    update public.profiles set is_admin = true, tutor_registration_status = 'approved' where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
after update of email, email_confirmed_at on auth.users
for each row execute function private.sync_auth_user();
