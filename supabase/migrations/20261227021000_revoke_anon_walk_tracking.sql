-- Impede chamada anônima das RPCs de acompanhamento do passeio.

revoke all on function public.advance_dog_walk_request(uuid, text) from public, anon;
revoke all on function public.update_own_walker_walk_presence(double precision, double precision) from public, anon;
grant execute on function public.advance_dog_walk_request(uuid, text) to authenticated;
grant execute on function public.update_own_walker_walk_presence(double precision, double precision) to authenticated;
