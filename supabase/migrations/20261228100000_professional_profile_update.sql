-- Edição do perfil profissional aprovado, com validação no banco e sincronização do diretório.

create or replace function private.is_professional_sync()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(current_setting('zelkin.professional_sync', true), '') = 'on';
$$;

create or replace function private.set_professional_sync(p_enabled boolean)
returns void
language sql
set search_path = ''
as $$
  select set_config('zelkin.professional_sync', case when p_enabled then 'on' else 'off' end, true);
$$;

revoke all on function private.is_professional_sync() from public, anon, authenticated;
revoke all on function private.set_professional_sync(boolean) from public, anon, authenticated;

-- Depois de aprovado, o cadastro profissional só muda pela função de atualização.
create or replace function private.protect_approved_professional()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  vet_status text;
  walker_status text;
begin
  if private.is_professional_sync() or auth.uid() is null then
    return new;
  end if;

  select vet_registration_status, walker_registration_status
    into vet_status, walker_status
  from public.profiles
  where id = new.user_id;

  if vet_status = 'approved' then
    new.vet_legal_name := old.vet_legal_name;
    new.vet_cpf := old.vet_cpf;
    new.vet_crmv_number := old.vet_crmv_number;
    new.vet_crmv_state := old.vet_crmv_state;
    new.vet_phone := old.vet_phone;
    new.vet_whatsapp := old.vet_whatsapp;
    new.vet_clinic_name := old.vet_clinic_name;
    new.vet_cep := old.vet_cep;
    new.vet_street := old.vet_street;
    new.vet_address_number := old.vet_address_number;
    new.vet_complement := old.vet_complement;
    new.vet_neighborhood := old.vet_neighborhood;
    new.vet_city := old.vet_city;
    new.vet_state := old.vet_state;
    new.vet_bio := old.vet_bio;
    new.vet_accepted_species := old.vet_accepted_species;
    new.vet_offers_emergency := old.vet_offers_emergency;
    new.vet_offers_24h := old.vet_offers_24h;
    new.vet_home_visits := old.vet_home_visits;
    new.declared_vet_responsibility_at := old.declared_vet_responsibility_at;
    new.accepted_vet_terms_at := old.accepted_vet_terms_at;
  end if;

  if walker_status = 'approved' then
    new.walker_phone := old.walker_phone;
    new.walker_whatsapp := old.walker_whatsapp;
    new.walker_cep := old.walker_cep;
    new.walker_street := old.walker_street;
    new.walker_address_number := old.walker_address_number;
    new.walker_complement := old.walker_complement;
    new.walker_neighborhood := old.walker_neighborhood;
    new.walker_city := old.walker_city;
    new.walker_state := old.walker_state;
    new.walker_bio := old.walker_bio;
    new.walker_accepted_sizes := old.walker_accepted_sizes;
    new.walker_max_dogs := old.walker_max_dogs;
    new.walker_duration_minutes := old.walker_duration_minutes;
    new.walker_weekdays := old.walker_weekdays;
    new.walker_weekends := old.walker_weekends;
    new.walker_offers_pickup := old.walker_offers_pickup;
    new.declared_walker_responsibility_at := old.declared_walker_responsibility_at;
    new.accepted_walker_terms_at := old.accepted_walker_terms_at;
  end if;

  return new;
end;
$$;

drop trigger if exists profile_private_protect_approved_professional on public.profile_private;
create trigger profile_private_protect_approved_professional
before update on public.profile_private
for each row execute function private.protect_approved_professional();

create or replace function private.protect_approved_crmv_card()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user uuid := coalesce(new.user_id, old.user_id);
begin
  if private.is_professional_sync() or auth.uid() is null then
    return coalesce(new, old);
  end if;
  if (tg_op <> 'INSERT' and old.kind = 'crmv_card') or (tg_op <> 'DELETE' and new.kind = 'crmv_card') then
    if exists (
      select 1 from public.profiles p
      where p.id = target_user and p.vet_registration_status = 'approved'
    ) then
      raise exception 'Troque a carteira do CRMV pela tela Meu perfil.';
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists profile_documents_protect_approved_crmv on public.profile_documents;
create trigger profile_documents_protect_approved_crmv
before insert or update or delete on public.profile_documents
for each row execute function private.protect_approved_crmv_card();

create or replace function private.protect_veterinarian_listing()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if private.is_professional_sync() or private.is_admin() then
    return new;
  end if;
  new.user_id := old.user_id;
  new.display_name := old.display_name;
  new.crmv_number := old.crmv_number;
  new.crmv_state := old.crmv_state;
  new.clinic_name := old.clinic_name;
  new.city := old.city;
  new.state := old.state;
  new.neighborhood := old.neighborhood;
  new.accepted_species := old.accepted_species;
  new.phone := old.phone;
  new.whatsapp := old.whatsapp;
  new.bio := old.bio;
  new.offers_emergency := old.offers_emergency;
  new.offers_24h := old.offers_24h;
  new.home_visits := old.home_visits;
  if new.listing_status = 'active' and not exists (
    select 1 from public.profiles p
    where p.id = old.user_id and p.vet_registration_status = 'approved'
  ) then
    new.listing_status := 'paused';
  end if;
  return new;
end;
$$;

create or replace function private.protect_dog_walker_listing()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if private.is_admin() then
    return new;
  end if;
  if private.is_professional_sync() then
    new.rating := old.rating;
    new.reviews_count := old.reviews_count;
    return new;
  end if;
  new.user_id := old.user_id;
  new.display_name := old.display_name;
  new.city := old.city;
  new.state := old.state;
  new.neighborhood := old.neighborhood;
  new.accepted_sizes := old.accepted_sizes;
  new.max_dogs := old.max_dogs;
  new.phone := old.phone;
  new.whatsapp := old.whatsapp;
  new.bio := old.bio;
  new.duration_minutes := old.duration_minutes;
  new.available_weekdays := old.available_weekdays;
  new.available_weekends := old.available_weekends;
  new.offers_pickup := old.offers_pickup;
  if new.listing_status = 'active' and not exists (
    select 1 from public.profiles p
    where p.id = old.user_id and p.walker_registration_status = 'approved'
  ) then
    new.listing_status := 'paused';
  end if;
  return new;
end;
$$;

create or replace function private.queue_professional_review(
  p_user_id uuid,
  p_persona text,
  p_flags text[]
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_persona = 'vet' then
    update public.profiles set vet_registration_status = 'pending_review' where id = p_user_id;
    update public.veterinarian_listings set listing_status = 'paused' where user_id = p_user_id;
  else
    update public.profiles set walker_registration_status = 'pending_review' where id = p_user_id;
    update public.dog_walker_listings set listing_status = 'paused' where user_id = p_user_id;
    update public.dog_walker_presence set is_available = false, updated_at = now() where user_id = p_user_id;
  end if;

  update public.registration_reviews
    set risk_flags = p_flags
    where user_id = p_user_id and persona = p_persona and status = 'pending';
  if not found then
    insert into public.registration_reviews (user_id, persona, status, risk_flags)
    values (p_user_id, p_persona, 'pending', p_flags);
  end if;
end;
$$;

revoke all on function private.queue_professional_review(uuid, text, text[]) from public, anon, authenticated;
