-- Avaliações, mensagens e diário de bordo vinculados à reserva correta.

create or replace function private.guard_review_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  booking public.bookings%rowtype;
  host uuid;
  requested public.reviews%rowtype := new;
begin
  if uid is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    select * into booking from public.bookings where id = new.booking_id;
    if booking.id is null or booking.status <> 'completed' then
      raise exception 'A avaliação fica disponível depois da estadia concluída.';
    end if;
    select l.host_id into host from public.listings l where l.id = booking.listing_id;
    new.listing_id := booking.listing_id;
    new.tutor_id := booking.tutor_id;
    new.host_id := host;
    new.tutor_care := null; new.tutor_cleanliness := null; new.tutor_communication := null;
    new.tutor_safety := null; new.tutor_average := null; new.tutor_comment := null; new.tutor_submitted_at := null;
    new.host_pet_behavior := null; new.host_medical_accuracy := null; new.host_punctuality := null;
    new.host_average := null; new.host_comment := null; new.host_submitted_at := null;
    new.created_at := now();
  else
    new := old;
  end if;

  if uid = new.tutor_id then
    if new.tutor_submitted_at is not null then
      raise exception 'Você já avaliou esta estadia.';
    end if;
    if requested.tutor_care is null or requested.tutor_cleanliness is null
       or requested.tutor_communication is null or requested.tutor_safety is null then
      raise exception 'Preencha todas as notas da avaliação.';
    end if;
    new.tutor_care := requested.tutor_care;
    new.tutor_cleanliness := requested.tutor_cleanliness;
    new.tutor_communication := requested.tutor_communication;
    new.tutor_safety := requested.tutor_safety;
    new.tutor_average := round((new.tutor_care + new.tutor_cleanliness + new.tutor_communication + new.tutor_safety) / 4.0, 1);
    new.tutor_comment := left(trim(coalesce(requested.tutor_comment, '')), 1000);
    new.tutor_submitted_at := now();
  elsif uid = new.host_id then
    if new.host_submitted_at is not null then
      raise exception 'Você já avaliou esta estadia.';
    end if;
    if requested.host_pet_behavior is null or requested.host_medical_accuracy is null
       or requested.host_punctuality is null then
      raise exception 'Preencha todas as notas da avaliação.';
    end if;
    new.host_pet_behavior := requested.host_pet_behavior;
    new.host_medical_accuracy := requested.host_medical_accuracy;
    new.host_punctuality := requested.host_punctuality;
    new.host_average := round((new.host_pet_behavior + new.host_medical_accuracy + new.host_punctuality) / 3.0, 1);
    new.host_comment := left(trim(coalesce(requested.host_comment, '')), 1000);
    new.host_submitted_at := now();
  else
    raise exception 'Somente participantes da estadia podem avaliar.';
  end if;

  new.is_revealed := new.tutor_submitted_at is not null and new.host_submitted_at is not null;
  new.revealed_at := case when new.is_revealed then now() end;
  return new;
end;
$$;

drop trigger if exists reviews_reveal_when_complete on public.reviews;
drop function if exists private.reveal_review_if_complete();
drop trigger if exists reviews_guard_write on public.reviews;
create trigger reviews_guard_write
before insert or update on public.reviews
for each row execute function private.guard_review_write();

create or replace function public.submit_booking_review(p_booking_id uuid, p_ratings jsonb, p_comment text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  booking public.bookings%rowtype;
  host uuid;
  existing uuid;
begin
  if uid is null then
    raise exception 'Faça login para avaliar.';
  end if;
  select * into booking from public.bookings where id = p_booking_id for update;
  select l.host_id into host from public.listings l where l.id = booking.listing_id;
  if booking.id is null or (uid <> booking.tutor_id and uid is distinct from host) then
    raise exception 'Somente participantes da estadia podem avaliar.';
  end if;

  select id into existing from public.reviews where booking_id = p_booking_id for update;
  if existing is null then
    insert into public.reviews (
      booking_id, listing_id, tutor_id, host_id,
      tutor_care, tutor_cleanliness, tutor_communication, tutor_safety, tutor_comment,
      host_pet_behavior, host_medical_accuracy, host_punctuality, host_comment
    ) values (
      booking.id, booking.listing_id, booking.tutor_id, host,
      (p_ratings->>'care')::int, (p_ratings->>'cleanliness')::int, (p_ratings->>'communication')::int,
      (p_ratings->>'safety')::int, p_comment,
      (p_ratings->>'petBehavior')::int, (p_ratings->>'medicalAccuracy')::int, (p_ratings->>'punctuality')::int,
      p_comment
    );
  else
    update public.reviews set
      tutor_care = (p_ratings->>'care')::int,
      tutor_cleanliness = (p_ratings->>'cleanliness')::int,
      tutor_communication = (p_ratings->>'communication')::int,
      tutor_safety = (p_ratings->>'safety')::int,
      tutor_comment = p_comment,
      host_pet_behavior = (p_ratings->>'petBehavior')::int,
      host_medical_accuracy = (p_ratings->>'medicalAccuracy')::int,
      host_punctuality = (p_ratings->>'punctuality')::int,
      host_comment = p_comment
    where id = existing;
  end if;
end;
$$;

create or replace function private.guard_message_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  new.body := trim(coalesce(new.body, ''));
  if new.body = '' or char_length(new.body) > 4000 then
    raise exception 'A mensagem deve ter entre 1 e 4000 caracteres.';
  end if;
  if new.daily_log_id is not null and not exists (
    select 1 from public.daily_logs d
    where d.id = new.daily_log_id and d.booking_id = new.booking_id and d.host_id = new.sender_id
  ) then
    raise exception 'Diário de bordo inválido.';
  end if;
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists messages_guard_insert on public.messages;
create trigger messages_guard_insert
before insert on public.messages
for each row execute function private.guard_message_insert();

create or replace function private.guard_daily_log_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if not exists (select 1 from public.bookings b where b.id = new.booking_id and b.status = 'in_progress') then
    raise exception 'O diário de bordo só pode ser publicado durante a estadia.';
  end if;
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists daily_logs_guard_insert on public.daily_logs;
create trigger daily_logs_guard_insert
before insert on public.daily_logs
for each row execute function private.guard_daily_log_insert();
