import { listingAcceptsSpecies } from '@/lib/petSpecies'
import type { Pet, PetSpecies } from '@/types'

interface CheckoutValidationInput {
  selectedPetIds: string[]
  selectedPets: Pet[]
  petsCountParam: number
  acceptedPolicy: boolean
  acceptedSpecies?: PetSpecies[]
}

export function validateCheckout(input: CheckoutValidationInput): Record<string, string> {
  const errors: Record<string, string> = {}

  if (input.selectedPetIds.length === 0 || input.selectedPetIds.length !== input.petsCountParam) {
    errors.pet =
      input.petsCountParam > 1
        ? `Selecione ${input.petsCountParam} pets para esta reserva`
        : 'Selecione o pet que irá se hospedar'
  }

  if (input.selectedPets.some((pet) => !pet.isVaccinated)) {
    errors.pet = 'Há pet com vacinas pendentes. Atualize o perfil antes de reservar.'
  }

  if (
    input.selectedPets.some((pet) => !listingAcceptsSpecies(input.acceptedSpecies, pet.species))
  ) {
    errors.pet = 'Esta acomodação não aceita o tipo de pet selecionado.'
  }

  if (!input.acceptedPolicy) {
    errors.policy = 'É obrigatório aceitar a política de cancelamento'
  }

  return errors
}
