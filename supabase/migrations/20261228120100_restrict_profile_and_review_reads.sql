-- Aplicar somente depois que o frontend publicado já usa list_visible_profiles e list_visible_reviews.
-- Remove o e-mail das consultas diretas e impede ler a avaliação da outra parte antes da revelação.

revoke select on public.profiles from anon, authenticated;
grant select (
  id, full_name, avatar_url, bio, phone, can_host, is_admin, is_host_verified, is_super_host,
  rating, reviews_count, created_at, updated_at,
  tutor_registration_status, host_registration_status, vet_registration_status, walker_registration_status
) on public.profiles to anon, authenticated;

revoke select on public.reviews from anon, authenticated;
