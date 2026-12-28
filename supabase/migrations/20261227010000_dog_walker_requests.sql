-- Pedidos de passeio com oferta, aceite e recusa do dog walker.

create table if not exists public.dog_walker_requests (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.profiles (id) on delete cascade,
  walker_id uuid references public.dog_walker_listings (user_id) on delete set null,
  pet_id uuid not null references public.pets (id) on delete cascade,
  pet_name text not null,
  pet_size text not null,
  tutor_name text not null,
  tutor_phone text not null default '',
  walker_name text not null default '',
  tutor_latitude numeric(8, 3) not null,
  tutor_longitude numeric(8, 3) not null,
  status text not null default 'pending',
  declined_walker_ids uuid[] not null default '{}',
  offered_at timestamptz not null default now(),
  expires_at timestamptz not null,
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dog_walker_requests_status_check
    check (status in ('pending', 'accepted', 'declined', 'cancelled', 'expired')),
  constraint dog_walker_requests_pet_size_check
    check (pet_size in ('Pequeno', 'Médio', 'Grande')),
  constraint dog_walker_requests_latitude_check check (tutor_latitude between -90 and 90),
  constraint dog_walker_requests_longitude_check check (tutor_longitude between -180 and 180)
);

create index if not exists dog_walker_requests_tutor_idx
  on public.dog_walker_requests (tutor_id, created_at desc);
create index if not exists dog_walker_requests_walker_idx
  on public.dog_walker_requests (walker_id, status, expires_at);

alter table public.dog_walker_requests replica identity full;
alter table public.dog_walker_requests enable row level security;

grant select on public.dog_walker_requests to authenticated;

drop policy if exists dog_walker_requests_select_participants on public.dog_walker_requests;
create policy dog_walker_requests_select_participants
on public.dog_walker_requests for select
to authenticated
using (
  tutor_id = (select auth.uid())
  or walker_id = (select auth.uid())
  or private.is_admin()
);

create or replace function private.haversine_km(
  lat1 double precision,
  lng1 double precision,
  lat2 double precision,
  lng2 double precision
)
returns double precision
language sql
immutable
as $$
  select 6371 * 2 * asin(
    sqrt(
      power(sin(radians(lat2 - lat1) / 2), 2)
      + cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
    )
  );
$$;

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
      and not (listing.user_id = any (coalesce(p_declined, '{}')));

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

create or replace function private.offer_dog_walk_request(p_request_id uuid, p_preferred uuid default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.dog_walker_requests%rowtype;
  next_walker uuid;
  next_name text;
begin
  select * into req from public.dog_walker_requests where id = p_request_id for update;
  if req.id is null then
    raise exception 'Pedido de passeio não encontrado.';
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
    update public.dog_walker_requests
    set walker_id = null,
        walker_name = '',
        status = 'expired',
        responded_at = now(),
        updated_at = now()
    where id = p_request_id;
    return;
  end if;

  select display_name into next_name
  from public.dog_walker_listings
  where user_id = next_walker;

  update public.dog_walker_requests
  set walker_id = next_walker,
      walker_name = coalesce(next_name, ''),
      status = 'pending',
      offered_at = now(),
      expires_at = now() + interval '45 seconds',
      responded_at = null,
      updated_at = now()
  where id = p_request_id;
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
    and status in ('pending', 'accepted')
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
  if req.status not in ('pending', 'accepted') then
    raise exception 'Este pedido já foi encerrado.';
  end if;

  update public.dog_walker_requests
  set status = 'cancelled',
      responded_at = now(),
      updated_at = now()
  where id = p_request_id;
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
  if req.status is distinct from 'pending' or req.expires_at > now() then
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

revoke all on function public.request_dog_walk(uuid, double precision, double precision, uuid) from public;
revoke all on function public.respond_dog_walk_request(uuid, boolean) from public;
revoke all on function public.cancel_dog_walk_request(uuid) from public;
revoke all on function public.sync_dog_walk_request(uuid) from public;
grant execute on function public.request_dog_walk(uuid, double precision, double precision, uuid) to authenticated;
grant execute on function public.respond_dog_walk_request(uuid, boolean) to authenticated;
grant execute on function public.cancel_dog_walk_request(uuid) to authenticated;
grant execute on function public.sync_dog_walk_request(uuid) to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'dog_walker_requests'
  ) then
    alter publication supabase_realtime add table public.dog_walker_requests;
  end if;
end;
$$;
