-- Cadastro minucioso: dados públicos no perfil, dados sensíveis em tabela privada.

alter table public.profiles
  add column if not exists tutor_registration_status text not null default 'incomplete',
  add column if not exists host_registration_status text not null default 'not_started';

alter table public.profiles
  drop constraint if exists profiles_tutor_registration_status_check,
  drop constraint if exists profiles_host_registration_status_check;

alter table public.profiles
  add constraint profiles_tutor_registration_status_check
    check (tutor_registration_status in ('incomplete', 'pending_review', 'approved', 'rejected')),
  add constraint profiles_host_registration_status_check
    check (host_registration_status in ('not_started', 'incomplete', 'pending_review', 'approved', 'rejected'));

create table if not exists public.profile_private (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  legal_name text not null default '',
  cpf text,
  birth_date date,
  phone text not null default '',
  cep text not null default '',
  street text not null default '',
  address_number text not null default '',
  complement text not null default '',
  neighborhood text not null default '',
  city text not null default '',
  state text not null default '',
  id_document_type text,
  host_phone text not null default '',
  host_cep text not null default '',
  host_street text not null default '',
  host_address_number text not null default '',
  host_complement text not null default '',
  host_neighborhood text not null default '',
  host_city text not null default '',
  host_state text not null default '',
  host_emergency_name text not null default '',
  host_emergency_phone text not null default '',
  host_emergency_relation text not null default '',
  house_rules text not null default '',
  pix_key_type text,
  pix_key text not null default '',
  accepted_terms_at timestamptz,
  accepted_privacy_at timestamptz,
  declared_truth_at timestamptz,
  declared_host_responsibility_at timestamptz,
  risk_flags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profile_private_cpf_format check (cpf is null or cpf ~ '^[0-9]{11}$'),
  constraint profile_private_id_document_type_check
    check (id_document_type is null or id_document_type in ('rg', 'cnh')),
  constraint profile_private_pix_key_type_check
    check (pix_key_type is null or pix_key_type in ('cpf', 'email', 'phone', 'random'))
);

create unique index if not exists profile_private_cpf_unique
  on public.profile_private (cpf)
  where cpf is not null;

create table if not exists public.profile_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('id_front', 'selfie', 'proof_of_address')),
  storage_path text not null,
  created_at timestamptz not null default now(),
  unique (user_id, kind)
);

create table if not exists public.registration_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  persona text not null check (persona in ('tutor', 'host')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  risk_flags text[] not null default '{}',
  notes text not null default '',
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists registration_reviews_pending_idx
  on public.registration_reviews (status, created_at desc);

insert into storage.buckets (id, name, public)
values ('kyc-documents', 'kyc-documents', false)
on conflict (id) do nothing;

alter table public.profile_private enable row level security;
alter table public.profile_documents enable row level security;
alter table public.registration_reviews enable row level security;

grant select, insert, update on public.profile_private to authenticated;
grant select, insert, update, delete on public.profile_documents to authenticated;
grant select on public.registration_reviews to authenticated;

create policy profile_private_select_own
on public.profile_private for select
to authenticated
using (user_id = (select auth.uid()) or private.is_admin());

create policy profile_private_insert_own
on public.profile_private for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy profile_private_update_own
on public.profile_private for update
to authenticated
using (user_id = (select auth.uid()) or private.is_admin())
with check (user_id = (select auth.uid()) or private.is_admin());

create policy profile_documents_select_own
on public.profile_documents for select
to authenticated
using (user_id = (select auth.uid()) or private.is_admin());

create policy profile_documents_insert_own
on public.profile_documents for insert
to authenticated
with check (user_id = (select auth.uid()));

create policy profile_documents_update_own
on public.profile_documents for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy profile_documents_delete_own
on public.profile_documents for delete
to authenticated
using (user_id = (select auth.uid()));

create policy registration_reviews_select_own
on public.registration_reviews for select
to authenticated
using (user_id = (select auth.uid()) or private.is_admin());

create policy storage_kyc_insert_own
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'kyc-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy storage_kyc_update_own
on storage.objects for update
to authenticated
using (
  bucket_id = 'kyc-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'kyc-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy storage_kyc_select_own_or_admin
on storage.objects for select
to authenticated
using (
  bucket_id = 'kyc-documents'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or private.is_admin()
  )
);

create policy storage_kyc_delete_own
on storage.objects for delete
to authenticated
using (
  bucket_id = 'kyc-documents'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
