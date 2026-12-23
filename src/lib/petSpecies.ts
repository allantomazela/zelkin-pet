import type { LucideIcon } from 'lucide-react'
import { Bird, Cat, Dog, Fish, PawPrint, Rabbit, Squirrel, Turtle } from 'lucide-react'
import type { PetSpecies } from '@/types'

export interface PetSpeciesOption {
  id: PetSpecies
  label: string
  plural: string
  searchHint: string
  icon: LucideIcon
}

export const PET_SPECIES_OPTIONS: PetSpeciesOption[] = [
  { id: 'cachorro', label: 'Cachorro', plural: 'Cães', searchHint: 'Pequeno, médio ou grande', icon: Dog },
  { id: 'gato', label: 'Gato', plural: 'Gatos', searchHint: 'Ambientes telados', icon: Cat },
  { id: 'ave', label: 'Ave', plural: 'Aves', searchHint: 'Gaiola, viveiro ou espaço fechado', icon: Bird },
  { id: 'reptil', label: 'Réptil', plural: 'Répteis', searchHint: 'Terrário e temperatura controlada', icon: Turtle },
  { id: 'equino', label: 'Equino', plural: 'Equinos', searchHint: 'Baia, piquete ou pasto', icon: PawPrint },
  { id: 'suino', label: 'Suíno', plural: 'Suínos', searchHint: 'Espaço externo ou baia', icon: PawPrint },
  { id: 'roedor', label: 'Roedor', plural: 'Roedores', searchHint: 'Hamster, coelho, porquinho-da-índia', icon: Rabbit },
  { id: 'peixe', label: 'Peixe', plural: 'Peixes', searchHint: 'Aquário ou lago ornamental', icon: Fish },
  { id: 'outro', label: 'Outro', plural: 'Outros', searchHint: 'Demais animais de companhia', icon: Squirrel },
]

export const ALL_PET_SPECIES: PetSpecies[] = PET_SPECIES_OPTIONS.map((option) => option.id)

export type PetCounts = Record<PetSpecies, number>

const SPECIES_SET = new Set<string>(ALL_PET_SPECIES)

export function isPetSpecies(value: string): value is PetSpecies {
  return SPECIES_SET.has(value)
}

export function getPetSpeciesOption(species: PetSpecies): PetSpeciesOption {
  return PET_SPECIES_OPTIONS.find((option) => option.id === species) ?? PET_SPECIES_OPTIONS[PET_SPECIES_OPTIONS.length - 1]
}

export function getPetSpeciesLabel(species: PetSpecies): string {
  return getPetSpeciesOption(species).label
}

export function createEmptyPetCounts(): PetCounts {
  return ALL_PET_SPECIES.reduce((counts, species) => {
    counts[species] = 0
    return counts
  }, {} as PetCounts)
}

export function createDefaultPetCounts(): PetCounts {
  return { ...createEmptyPetCounts(), cachorro: 1 }
}

export function normalizePetCounts(counts?: Partial<PetCounts> | null): PetCounts {
  const next = createEmptyPetCounts()
  if (!counts) return createDefaultPetCounts()

  for (const species of ALL_PET_SPECIES) {
    const value = Number(counts[species] ?? 0)
    next[species] = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  }

  return next
}

export function totalPetCount(counts: PetCounts): number {
  return ALL_PET_SPECIES.reduce((total, species) => total + (counts[species] || 0), 0)
}

export function selectedPetSpecies(counts: PetCounts): PetSpecies[] {
  return ALL_PET_SPECIES.filter((species) => (counts[species] || 0) > 0)
}

export function formatPetCountsSummary(counts: PetCounts): string {
  const total = totalPetCount(counts)
  if (total === 0) return 'Nenhum pet'

  const parts = selectedPetSpecies(counts).map((species) => {
    const option = getPetSpeciesOption(species)
    const count = counts[species]
    const name = count === 1 ? option.label.toLowerCase() : option.plural.toLowerCase()
    return `${count} ${name}`
  })

  return `${total} pet${total > 1 ? 's' : ''} (${parts.join(', ')})`
}

export function formatAcceptedSpecies(speciesList?: PetSpecies[]): string {
  const accepted = speciesList?.length ? speciesList : ALL_PET_SPECIES
  if (accepted.length === ALL_PET_SPECIES.length) return 'Todos os tipos de pet'
  return accepted.map(getPetSpeciesLabel).join(', ')
}

export function listingAcceptsSpecies(accepted: PetSpecies[] | undefined, species: PetSpecies): boolean {
  const allowed = accepted?.length ? accepted : ALL_PET_SPECIES
  return allowed.includes(species)
}

export function normalizeAcceptedSpecies(values?: string[] | null): PetSpecies[] {
  const accepted = (values ?? []).filter(isPetSpecies)
  return accepted.length > 0 ? accepted : [...ALL_PET_SPECIES]
}
