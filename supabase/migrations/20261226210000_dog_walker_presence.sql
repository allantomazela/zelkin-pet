-- Presença aproximada de dog walkers disponíveis, no estilo de mapa ao vivo.

create table if not exists public.dog_walker_presence (
  user_id uuid primary key references public.dog_walker_listings (user_id) on delete cascade,
  latitude numeric(8, 3) not null,
  longitude numeric(8, 3) not null,
  is_available boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint dog_walker_presence_latitude_check check (latitude between -90 and 90),
  constraint dog_walker_presence_longitude_check check (longitude between -180 and 180)
);

create index if not exists dog_walker_presence_available_idx
  on public.dog_walker_presence (is_available, updated_at desc);

alter table public.dog_walker_presence replica identity full;
alter table public.dog_walker_presence enable row level security;

grant select on public.dog_walker_presence to anon, authenticated;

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
);

create or replace function public.upsert_own_walker_presence(
  p_latitude double precision,
  p_longitude double precision,
  p_available boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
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

  if walker_status is distinct from 'approved' then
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
$$;

revoke all on function public.upsert_own_walker_presence(double precision, double precision, boolean) from public;
grant execute on function public.upsert_own_walker_presence(double precision, double precision, boolean) to authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'dog_walker_presence'
  ) then
    alter publication supabase_realtime add table public.dog_walker_presence;
  end if;
end;
$$;
