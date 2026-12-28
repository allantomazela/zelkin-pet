-- Despacho automático: distância continua principal; reputação decide só na faixa próxima.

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
  nearest_km double precision;
  reputation_band_km constant double precision := 3;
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

  select min(
    private.haversine_km(
      p_latitude,
      p_longitude,
      presence.latitude::double precision,
      presence.longitude::double precision
    )
  )
    into nearest_km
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
    ) <= 20;

  if nearest_km is null then
    return null;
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
    and private.haversine_km(
      p_latitude,
      p_longitude,
      presence.latitude::double precision,
      presence.longitude::double precision
    ) <= nearest_km + reputation_band_km
  order by
    listing.rating desc,
    listing.reviews_count desc,
    private.haversine_km(
      p_latitude,
      p_longitude,
      presence.latitude::double precision,
      presence.longitude::double precision
    )
  limit 1;

  return chosen;
end;
$$;
