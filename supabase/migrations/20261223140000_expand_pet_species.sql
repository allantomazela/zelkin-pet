-- Amplia as espécies de pets e registra quais tipos cada anúncio aceita.

alter table public.pets
  drop constraint if exists pets_species_check;

alter table public.pets
  add constraint pets_species_check
  check (
    species in (
      'cachorro',
      'gato',
      'ave',
      'reptil',
      'equino',
      'suino',
      'roedor',
      'peixe',
      'outro'
    )
  );

alter table public.listings
  add column if not exists accepted_species text[] not null
  default array[
    'cachorro',
    'gato',
    'ave',
    'reptil',
    'equino',
    'suino',
    'roedor',
    'peixe',
    'outro'
  ]::text[];

alter table public.listings
  drop constraint if exists listings_accepted_species_check;

alter table public.listings
  add constraint listings_accepted_species_check
  check (
    cardinality(accepted_species) > 0
    and accepted_species <@ array[
      'cachorro',
      'gato',
      'ave',
      'reptil',
      'equino',
      'suino',
      'roedor',
      'peixe',
      'outro'
    ]::text[]
  );
