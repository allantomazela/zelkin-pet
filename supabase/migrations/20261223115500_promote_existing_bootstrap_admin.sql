-- A conta master pode ter sido criada antes da lista de administradores.
-- O gatilho de proteção de flags impedia o update direto, então a promoção
-- existente precisa desligar esse gatilho só durante o ajuste.

alter table public.profiles disable trigger profiles_protect_flags;

update public.profiles p
set is_admin = true
from auth.users u
where p.id = u.id
  and lower(coalesce(u.email, '')) in (
    select a.email from private.bootstrap_admins a
  );

alter table public.profiles enable trigger profiles_protect_flags;
