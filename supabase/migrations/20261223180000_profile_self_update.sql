-- Permite atualizar o perfil depois da aprovação. Só a análise em andamento permanece bloqueada.

create or replace function private.protect_private_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tutor_status text;
  host_status text;
begin
  if private.is_admin() then
    return new;
  end if;

  select tutor_registration_status, host_registration_status
    into tutor_status, host_status
  from public.profiles
  where id = new.user_id;

  if tutor_status = 'pending_review' then
    new.legal_name := old.legal_name;
    new.cpf := old.cpf;
    new.birth_date := old.birth_date;
    new.phone := old.phone;
    new.cep := old.cep;
    new.street := old.street;
    new.address_number := old.address_number;
    new.complement := old.complement;
    new.neighborhood := old.neighborhood;
    new.city := old.city;
    new.state := old.state;
    new.id_document_type := old.id_document_type;
    new.accepted_terms_at := old.accepted_terms_at;
    new.accepted_privacy_at := old.accepted_privacy_at;
    new.declared_truth_at := old.declared_truth_at;
  end if;

  if host_status = 'pending_review' then
    new.host_phone := old.host_phone;
    new.host_cep := old.host_cep;
    new.host_street := old.host_street;
    new.host_address_number := old.host_address_number;
    new.host_complement := old.host_complement;
    new.host_neighborhood := old.host_neighborhood;
    new.host_city := old.host_city;
    new.host_state := old.host_state;
    new.host_emergency_name := old.host_emergency_name;
    new.host_emergency_phone := old.host_emergency_phone;
    new.host_emergency_relation := old.host_emergency_relation;
    new.house_rules := old.house_rules;
    new.pix_key_type := old.pix_key_type;
    new.pix_key := old.pix_key;
    new.declared_host_responsibility_at := old.declared_host_responsibility_at;
  end if;

  return new;
end;
$$;

create or replace function private.protect_kyc_documents()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tutor_status text;
  host_status text;
  target_user uuid := coalesce(new.user_id, old.user_id);
  target_kind text := coalesce(new.kind, old.kind);
begin
  if private.is_admin() then
    return coalesce(new, old);
  end if;

  select tutor_registration_status, host_registration_status
    into tutor_status, host_status
  from public.profiles
  where id = target_user;

  if target_kind in ('id_front', 'selfie') and tutor_status = 'pending_review' then
    raise exception 'Os documentos de identidade ficam bloqueados enquanto o cadastro estiver em análise.';
  end if;
  if target_kind = 'proof_of_address' and host_status = 'pending_review' then
    raise exception 'O comprovante de endereço fica bloqueado enquanto o cadastro estiver em análise.';
  end if;

  return coalesce(new, old);
end;
$$;
