-- Reputação do dog walker: avaliação após o passeio e média pública no diretório.

alter table public.dog_walker_listings
  add column if not exists rating numeric(3, 2) not null default 0,
  add column if not exists reviews_count integer not null default 0;

alter table public.dog_walker_listings
  drop constraint if exists dog_walker_listings_rating_check;
alter table public.dog_walker_listings
  add constraint dog_walker_listings_rating_check
  check (rating >= 0 and rating <= 5);

alter table public.dog_walker_listings
  drop constraint if exists dog_walker_listings_reviews_count_check;
alter table public.dog_walker_listings
  add constraint dog_walker_listings_reviews_count_check
  check (reviews_count >= 0);

create table if not exists public.dog_walker_reviews (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null unique references public.dog_walker_requests (id) on delete cascade,
  tutor_id uuid not null references public.profiles (id) on delete cascade,
  walker_id uuid not null references public.dog_walker_listings (user_id) on delete cascade,
  rating integer not null,
  comment text not null default '',
  created_at timestamptz not null default now(),
  constraint dog_walker_reviews_rating_check check (rating between 1 and 5),
  constraint dog_walker_reviews_comment_check check (char_length(comment) <= 500)
);

create index if not exists dog_walker_reviews_walker_idx
  on public.dog_walker_reviews (walker_id, created_at desc);

alter table public.dog_walker_reviews enable row level security;

grant select on public.dog_walker_reviews to anon, authenticated;

drop policy if exists dog_walker_reviews_select_public on public.dog_walker_reviews;
create policy dog_walker_reviews_select_public
on public.dog_walker_reviews for select
to anon, authenticated
using (
  tutor_id = (select auth.uid())
  or walker_id = (select auth.uid())
  or private.is_admin()
  or exists (
    select 1
    from public.dog_walker_listings listing
    where listing.user_id = dog_walker_reviews.walker_id
      and listing.listing_status = 'active'
  )
);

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
  new.user_id := old.user_id;
  new.display_name := old.display_name;
  new.city := old.city;
  new.state := old.state;
  new.neighborhood := old.neighborhood;
  new.accepted_sizes := old.accepted_sizes;
  new.max_dogs := old.max_dogs;
  if current_user = 'authenticated' then
    new.rating := old.rating;
    new.reviews_count := old.reviews_count;
  end if;
  return new;
end;
$$;

create or replace function private.refresh_dog_walker_rating(p_walker_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  avg_rating numeric(3, 2);
  total integer;
begin
  select coalesce(round(avg(rating)::numeric, 2), 0), count(*)
    into avg_rating, total
  from public.dog_walker_reviews
  where walker_id = p_walker_id;

  update public.dog_walker_listings
  set rating = avg_rating,
      reviews_count = total,
      updated_at = now()
  where user_id = p_walker_id;
end;
$$;

create or replace function public.submit_dog_walker_review(
  p_request_id uuid,
  p_rating integer,
  p_comment text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  req public.dog_walker_requests%rowtype;
  review_id uuid;
  clean_comment text := left(trim(coalesce(p_comment, '')), 500);
begin
  if uid is null then
    raise exception 'Faça login para avaliar o dog walker.';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'A nota deve ser de 1 a 5.';
  end if;

  select * into req from public.dog_walker_requests where id = p_request_id;
  if req.id is null or req.tutor_id is distinct from uid then
    raise exception 'Você só pode avaliar o seu passeio.';
  end if;
  if req.status is distinct from 'completed' or req.walker_id is null then
    raise exception 'A avaliação fica disponível depois do passeio concluído.';
  end if;

  insert into public.dog_walker_reviews (request_id, tutor_id, walker_id, rating, comment)
  values (req.id, uid, req.walker_id, p_rating, clean_comment)
  returning id into review_id;

  perform private.refresh_dog_walker_rating(req.walker_id);
  return review_id;
exception
  when unique_violation then
    raise exception 'Este passeio já foi avaliado.';
end;
$$;

revoke all on function public.submit_dog_walker_review(uuid, integer, text) from public;
grant execute on function public.submit_dog_walker_review(uuid, integer, text) to authenticated;
