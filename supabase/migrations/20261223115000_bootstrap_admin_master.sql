-- Garante o acesso master do desenvolvedor, inclusive no primeiro cadastro.

create table if not exists private.bootstrap_admins (
  email text primary key
);

revoke all on table private.bootstrap_admins from public, anon, authenticated;

insert into private.bootstrap_admins (email)
values ('allantomazela@gmail.com')
on conflict (email) do nothing;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_email text := lower(coalesce(new.email, ''));
begin
  insert into public.profiles (id, email, full_name, avatar_url, is_admin)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'tutor'), '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', ''),
    exists (
      select 1
      from private.bootstrap_admins a
      where a.email = user_email
    )
  );
  return new;
end;
$$;

update public.profiles p
set is_admin = true
from auth.users u
where p.id = u.id
  and lower(coalesce(u.email, '')) in (
    select a.email from private.bootstrap_admins a
  );
