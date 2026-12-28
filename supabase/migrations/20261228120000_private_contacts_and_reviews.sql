-- Entrega perfis sem e-mail e avaliações sem o conteúdo da outra parte antes da revelação.
-- O frontend publicado precisa passar a usar estas funções antes da restrição seguinte.

create or replace function public.list_visible_profiles()
returns table (
  id uuid,
  full_name text,
  avatar_url text,
  bio text,
  phone text,
  can_host boolean,
  is_admin boolean,
  is_host_verified boolean,
  is_super_host boolean,
  rating numeric,
  reviews_count integer,
  created_at timestamptz,
  tutor_registration_status text,
  host_registration_status text,
  vet_registration_status text,
  walker_registration_status text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id, p.full_name, p.avatar_url, p.bio, p.phone, p.can_host, p.is_admin,
    p.is_host_verified, p.is_super_host, p.rating, p.reviews_count, p.created_at,
    p.tutor_registration_status, p.host_registration_status, p.vet_registration_status,
    p.walker_registration_status
  from public.profiles p
  where p.can_host
    or p.id = auth.uid()
    or private.is_admin()
    or private.shares_booking_with(p.id);
$$;

create or replace function public.list_pending_review_contacts()
returns table (user_id uuid, email text)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not private.is_admin() then
    raise exception 'Apenas a administração pode consultar estes contatos.';
  end if;

  return query
  select distinct p.id, p.email
  from public.profiles p
  join public.registration_reviews r on r.user_id = p.id
  where r.status = 'pending';
end;
$$;

create or replace function public.list_visible_reviews()
returns table (
  id uuid,
  booking_id uuid,
  listing_id uuid,
  tutor_id uuid,
  host_id uuid,
  tutor_care integer,
  tutor_cleanliness integer,
  tutor_communication integer,
  tutor_safety integer,
  tutor_average numeric,
  tutor_comment text,
  tutor_submitted_at timestamptz,
  host_pet_behavior integer,
  host_medical_accuracy integer,
  host_punctuality integer,
  host_average numeric,
  host_comment text,
  host_submitted_at timestamptz,
  is_revealed boolean,
  revealed_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.id, r.booking_id, r.listing_id, r.tutor_id, r.host_id,
    case when visible.tutor then r.tutor_care end,
    case when visible.tutor then r.tutor_cleanliness end,
    case when visible.tutor then r.tutor_communication end,
    case when visible.tutor then r.tutor_safety end,
    case when visible.tutor then r.tutor_average end,
    case when visible.tutor then r.tutor_comment end,
    r.tutor_submitted_at,
    case when visible.host then r.host_pet_behavior end,
    case when visible.host then r.host_medical_accuracy end,
    case when visible.host then r.host_punctuality end,
    case when visible.host then r.host_average end,
    case when visible.host then r.host_comment end,
    r.host_submitted_at,
    r.is_revealed,
    r.revealed_at
  from public.reviews r
  cross join lateral (
    select
      r.is_revealed or private.is_admin() or r.tutor_id = auth.uid() as tutor,
      r.is_revealed or private.is_admin() or r.host_id = auth.uid() as host
  ) visible
  where r.is_revealed
    or r.tutor_id = auth.uid()
    or r.host_id = auth.uid()
    or private.is_admin();
$$;

revoke all on function public.list_visible_profiles() from public;
revoke all on function public.list_visible_reviews() from public;
revoke all on function public.list_pending_review_contacts() from public, anon;
grant execute on function public.list_visible_profiles() to anon, authenticated, service_role;
grant execute on function public.list_visible_reviews() to anon, authenticated, service_role;
grant execute on function public.list_pending_review_contacts() to authenticated, service_role;
