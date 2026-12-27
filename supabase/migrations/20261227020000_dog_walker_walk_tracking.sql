-- Acompanhamento do passeio aceito: status ao vivo e posição só para o tutor do pedido.

alter table public.dog_walker_requests
  drop constraint if exists dog_walker_requests_status_check;

alter table public.dog_walker_requests
  add constraint dog_walker_requests_status_check
  check (status in (
    'pending',
    'accepted',
    'en_route',
    'in_progress',
    'completed',
    'declined',
    'cancelled',
    'expired'
  ));

create index if not exists dog_walker_requests_active_walker_idx
  on public.dog_walker_requests (walker_id)
  where status in ('accepted', 'en_route', 'in_progress');

create or replace function private.has_live_dog_walk(p_walker_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.dog_walker_requests req
    where req.walker_id = p_walker_id
      and req.status in ('accepted', 'en_route', 'in_progress')
  );
$$;

drop policy if exists dog_walker_presence_select_visible on public.dog_walker_presence;
create policy dog_walker_presence_select_visible
on public.dog_walker_presence for select
to anon, authenticated
using (
  user_id = (select auth.uid())
  or private.is_admin()
  or (
    is_available
    and updated_at > now() - interval '10 minutes'
    and exists (
      select 1
      from public.dog_walker_listings listing
      where listing.user_id = dog_walker_presence.user_id
        and listing.listing_status = 'active'
    )
  )
  or exists (
    select 1
    from public.dog_walker_requests req
    where req.walker_id = dog_walker_presence.user_id
      and req.tutor_id = (select auth.uid())
      and req.status in ('accepted', 'en_route', 'in_progress')
  )
);

create or replace function private.find_next_available_walker(
  p_tutor_id uuid,
  p_pet_size text,
  p_latitude double precision,
  p_longitude double precision,
  p_declined uuid[],
  p_preferred uuid default null
)
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  chosen uuid;
begin
  if p_preferred is not null then
    select listing.user_id into chosen
    from public.dog_walker_listings listing
    join public.dog_walker_presence presence on presence.user_id = listing.user_id
    where listing.user_id = p_preferred
      and listing.user_id <> p_tutor_id
      and listing.listing_status = 'active'
      and p_pet_size = any (listing.accepted_sizes)
      and presence.is_available
      and presence.updated_at > now() - interval '10 minutes'
      and not (listing.user_id = any (coalesce(p_declined, '{}')))
      and not private.has_live_dog_walk(listing.user_id);

    if chosen is not null then
      return chosen;
    end if;
  end if;

  select listing.user_id into chosen
  from public.dog_walker_listings listing
  join public.dog_walker_presence presence on presence.user_id = listing.user_id
  where listing.user_id <> p_tutor_id
    and listing.listing_status = 'active'
    and p_pet_size = any (listing.accepted_sizes)
    and presence.is_available
    and presence.updated_at > now() - interval '10 minutes'
    and not (listing.user_id = any (coalesce(p_declined, '{}')))
    and not private.has_live_dog_walk(listing.user_id)
    and private.haversine_km(
      p_latitude,
      p_longitude,
      presence.latitude::double precision,
      presence.longitude::double precision
    ) <= 20
  order by private.haversine_km(
    p_latitude,
    p_longitude,
    presence.latitude::double precision,
    presence.longitude::double precision
  )
  limit 1;

  return chosen;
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

  if req.expires_at <= now() then
    update public.dog_walker_requests
    set declined_walker_ids = array_append(declined_walker_ids, uid),
        updated_at = now()
    where id = p_request_id;
    perform private.offer_dog_walk_request(p_request_id, null);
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

create or replace function public.cancel_dog_walk_request(p_request_id uuid)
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
    raise exception 'Faça login para cancelar o pedido.';
  end if;

  select * into req from public.dog_walker_requests where id = p_request_id for update;
  if req.id is null or req.tutor_id is distinct from uid then
    raise exception 'Você só pode cancelar o seu pedido.';
  end if;
  if req.status not in ('pending', 'accepted', 'en_route') then
    raise exception 'Este pedido já foi encerrado.';
  end if;

  update public.dog_walker_requests
  set status = 'cancelled',
      responded_at = now(),
      updated_at = now()
  where id = p_request_id;
end;
$$;

create or replace function public.advance_dog_walk_request(p_request_id uuid, p_status text)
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
    raise exception 'Faça login para atualizar o passeio.';
  end if;

  select * into req from public.dog_walker_requests where id = p_request_id for update;
  if req.id is null or req.walker_id is distinct from uid then
    raise exception 'Este passeio não está disponível para você.';
  end if;

  if req.status = 'accepted' and p_status = 'en_route' then
    update public.dog_walker_requests
    set status = 'en_route', updated_at = now()
    where id = p_request_id;
    return;
  end if;

  if req.status = 'en_route' and p_status = 'in_progress' then
    update public.dog_walker_requests
    set status = 'in_progress', updated_at = now()
    where id = p_request_id;
    return;
  end if;

  if req.status = 'in_progress' and p_status = 'completed' then
    update public.dog_walker_requests
    set status = 'completed',
        responded_at = now(),
        updated_at = now()
    where id = p_request_id;
    return;
  end if;

  raise exception 'Não é possível avançar este passeio agora.';
end;
$$;

create or replace function public.update_own_walker_walk_presence(
  p_latitude double precision,
  p_longitude double precision
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Faça login para compartilhar a posição do passeio.';
  end if;

  if not private.has_live_dog_walk(uid) then
    raise exception 'Não há passeio em andamento para atualizar a posição.';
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
    false,
    now()
  )
  on conflict (user_id) do update set
    latitude = excluded.latitude,
    longitude = excluded.longitude,
    is_available = false,
    updated_at = now();
end;
$$;

revoke all on function public.advance_dog_walk_request(uuid, text) from public;
revoke all on function public.update_own_walker_walk_presence(double precision, double precision) from public;
grant execute on function public.advance_dog_walk_request(uuid, text) to authenticated;
grant execute on function public.update_own_walker_walk_presence(double precision, double precision) to authenticated;
