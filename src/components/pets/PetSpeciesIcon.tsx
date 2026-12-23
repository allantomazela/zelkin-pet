import { getPetSpeciesOption } from '@/lib/petSpecies'
import type { PetSpecies } from '@/types'

interface PetSpeciesIconProps {
  species: PetSpecies
  className?: string
}

export function PetSpeciesIcon({ species, className }: PetSpeciesIconProps) {
  const Icon = getPetSpeciesOption(species).icon
  return <Icon className={className} />
}
