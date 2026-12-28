-- Protege privilégios, status de cadastro e reputação contra alterações diretas do cliente.
-- Os gatilhos rodam como SECURITY INVOKER para que current_user identifique a escrita vinda da API.
-- Funções SECURITY DEFINER continuam podendo atualizar esses campos.

create or replace function private.protect_profile_flags()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin) then
    return new;
  end if;

  new.id := old.id;
  new.email := old.email;
  new.phone := old.phone;
  new.can_host := old.can_host;
  new.is_admin := old.is_admin;
  new.is_host_verified := old.is_host_verified;
  new.is_super_host := old.is_super_host;
  new.rating := old.rating;
  new.reviews_count := old.reviews_count;
  new.created_at := old.created_at;
  new.tutor_registration_status := old.tutor_registration_status;
  new.host_registration_status := old.host_registration_status;
  new.vet_registration_status := old.vet_registration_status;
  new.walker_registration_status := old.walker_registration_status;

  if new.full_name is distinct from old.full_name and char_length(new.full_name) > 120 then
    raise exception 'O nome de exibição deve ter no máximo 120 caracteres.';
  end if;
  if new.bio is distinct from old.bio and char_length(new.bio) > 500 then
    raise exception 'A apresentação deve ter no máximo 500 caracteres.';
  end if;
  if new.avatar_url is distinct from old.avatar_url
     and new.avatar_url <> ''
     and new.avatar_url !~ '^(https://|/)' then
    raise exception 'Foto de perfil inválida.';
  end if;
  return new;
end;
$$;

create or replace function private.protect_listing_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.service_fee_percent := 12;
    new.rating := 0;
    new.reviews_count := 0;
    new.created_at := now();
    new.updated_at := now();
  else
    new.id := old.id;
    new.host_id := old.host_id;
    new.service_fee_percent := old.service_fee_percent;
    new.rating := old.rating;
    new.reviews_count := old.reviews_count;
    new.created_at := old.created_at;
  end if;

  if new.status = 'active' and not exists (
    select 1 from public.profiles p
    where p.id = new.host_id
      and p.can_host
      and p.host_registration_status = 'approved'
      and p.tutor_registration_status = 'approved'
  ) then
    raise exception 'Conclua e aprove o cadastro de anfitrião para publicar anúncios.';
  end if;
  return new;
end;
$$;

drop trigger if exists listings_protect_fields on public.listings;
create trigger listings_protect_fields
before insert or update on public.listings
for each row execute function private.protect_listing_fields();

create or replace function private.protect_pet_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.rating := null;
    new.reviews_count := 0;
    new.created_at := now();
    new.updated_at := now();
    if new.health_declared_at is not null then
      new.health_declared_at := now();
    end if;
  else
    new.id := old.id;
    new.owner_id := old.owner_id;
    new.rating := old.rating;
    new.reviews_count := old.reviews_count;
    new.created_at := old.created_at;
    if new.health_declared_at is not null and new.health_declared_at is distinct from old.health_declared_at then
      new.health_declared_at := now();
    end if;
  end if;

  if coalesce(new.vaccine_card_url, '') <> ''
     and (tg_op = 'INSERT' or new.vaccine_card_url is distinct from old.vaccine_card_url)
     and split_part(new.vaccine_card_url, '/', 1) <> new.owner_id::text then
    raise exception 'Carteira de vacinação inválida.';
  end if;
  return new;
end;
$$;

drop trigger if exists pets_protect_fields on public.pets;
create trigger pets_protect_fields
before insert or update on public.pets
for each row execute function private.protect_pet_fields();

-- No diretório profissional o cliente só alterna a publicação.
create or replace function private.protect_veterinarian_listing()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  next_status text := new.listing_status;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin) then
    return new;
  end if;

  new := old;
  if next_status = 'active' and not exists (
    select 1 from public.profiles p
    where p.id = old.user_id and p.vet_registration_status = 'approved'
  ) then
    next_status := 'paused';
  end if;
  new.listing_status := next_status;
  return new;
end;
$$;

create or replace function private.protect_dog_walker_listing()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  next_status text := new.listing_status;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_admin) then
    return new;
  end if;

  new := old;
  if next_status = 'active' and not exists (
    select 1 from public.profiles p
    where p.id = old.user_id
      and p.walker_registration_status = 'approved'
      and p.tutor_registration_status = 'approved'
  ) then
    next_status := 'paused';
  end if;
  new.listing_status := next_status;
  return new;
end;
$$;

update public.profiles
set can_host = false
where can_host and not is_admin and host_registration_status <> 'approved';
