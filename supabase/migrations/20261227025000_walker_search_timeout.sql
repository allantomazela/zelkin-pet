-- Busca de passeio com tempo máximo e encerramento automático.

create or replace function private.dog_walk_search_deadline(p_created_at timestamptz)
returns timestamptz
language sql
immutable
as $$
  select p_created_at + interval '45 seconds';
$$;

create or replace function private.expire_dog_walk_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.dog_walker_requests
  set walker_id = null,
      walker_name = '',
      status = 'expired',
      responded_at = now(),
      updated_at = now()
  where id = p_request_id
    and status = 'pending';
end;
$$;

create or replace function private.offer_dog_walk_request(
  p_request_id uuid,
  p_preferred uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.dog_walker_requests%rowtype;
  next_walker uuid;
  next_name text;
  offer_deadline timestamptz;
begin
  select * into req from public.dog_walker_requests where id = p_request_id for update;
  if req.id is null then
    raise exception 'Pedido de passeio não encontrado.';
  end if;
  if req.status is distinct from 'pending' then
    return;
  end if;

  if private.dog_walk_search_deadline(req.created_at) <= now() then
    perform private.expire_dog_walk_request(p_request_id);
    return;
  end if;

  next_walker := private.find_next_available_walker(
    req.tutor_id,
    req.pet_size,
    req.tutor_latitude::double precision,
    req.tutor_longitude::double precision,
    req.declined_walker_ids,
    p_preferred
  );

  if next_walker is null then
    perform private.expire_dog_walk_request(p_request_id);
    return;
  end if;

  select display_name into next_name
  from public.dog_walker_listings
  where user_id = next_walker;

  offer_deadline := least(
    now() + interval '45 seconds',
    private.dog_walk_search_deadline(req.created_at)
  );

  update public.dog_walker_requests
  set walker_id = next_walker,
      walker_name = coalesce(next_name, ''),
      status = 'pending',
      offered_at = now(),
      expires_at = offer_deadline,
      responded_at = null,
      updated_at = now()
  where id = p_request_id;
end;
$$;

create or replace function private.advance_pending_dog_walk_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.dog_walker_requests%rowtype;
begin
  select * into req from public.dog_walker_requests where id = p_request_id for update;
  if req.id is null or req.status is distinct from 'pending' then
    return;
  end if;

  if private.dog_walk_search_deadline(req.created_at) <= now() then
    perform private.expire_dog_walk_request(p_request_id);
    return;
  end if;

  if req.expires_at > now() then
    return;
  end if;

  if req.walker_id is not null then
    update public.dog_walker_requests
    set declined_walker_ids = array_append(declined_walker_ids, req.walker_id),
        updated_at = now()
    where id = p_request_id;
  end if;

  perform private.offer_dog_walk_request(p_request_id, null);
end;
$$;

create or replace function public.request_dog_walk(
  p_pet_id uuid,
  p_latitude double precision,
  p_longitude double precision,
  p_walker_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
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
  where id = uid;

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
$$;

create or replace function public.respond_dog_walk_request(p_request_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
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
    update public.dog_walker_requests
    set status = 'accepted',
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
$$;

create or replace function public.sync_dog_walk_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  req public.dog_walker_requests%rowtype;
begin
  if uid is null then
    raise exception 'Faça login para atualizar o pedido.';
  end if;

  select * into req from public.dog_walker_requests where id = p_request_id for update;
  if req.id is null then
    raise exception 'Pedido de passeio não encontrado.';
  end if;
  if req.tutor_id is distinct from uid and req.walker_id is distinct from uid and not private.is_admin() then
    raise exception 'Você não pode atualizar este pedido.';
  end if;

  perform private.advance_pending_dog_walk_request(p_request_id);
end;
$$;

revoke all on function public.request_dog_walk(uuid, double precision, double precision, uuid) from public;
revoke all on function public.respond_dog_walk_request(uuid, boolean) from public;
revoke all on function public.sync_dog_walk_request(uuid) from public;
grant execute on function public.request_dog_walk(uuid, double precision, double precision, uuid) to authenticated;
grant execute on function public.respond_dog_walk_request(uuid, boolean) to authenticated;
grant execute on function public.sync_dog_walk_request(uuid) to authenticated;

update public.dog_walker_requests
set walker_id = null,
    walker_name = '',
    status = 'expired',
    responded_at = now(),
    updated_at = now()
where status = 'pending'
  and (
    expires_at <= now()
    or created_at + interval '45 seconds' <= now()
  );
