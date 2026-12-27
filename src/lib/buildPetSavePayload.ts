import { formatPetAge } from '@/lib/petAge'
import { PET_HEALTH_DECLARATION_VERSION, type PetVaccinationDraft } from '@/lib/petVaccines'
import type { EnergyLevel, Pet, PetSize, PetSpecies } from '@/types'

interface BuildPetSavePayloadInput {
  name: string
  species: PetSpecies
  breed: string
  size: PetSize
  birthDate: string
  weightKg: string
  color: string
  microchip: string
  gender: 'Macho' | 'Fêmea'
  isNeutered: boolean
  isVaccinated: boolean
  vaccineCardUrl?: string
  filledVaccinations: PetVaccinationDraft[]
  vetClinic: string
  selectedTags: string[]
  energyLevel: EnergyLevel
  specialNeeds: string
  fearsAndTriggers: string
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  photo: string
}

export function buildPetSavePayload(input: BuildPetSavePayloadInput): Omit<Pet, 'id' | 'ownerId'> {
  const weight = input.weightKg.trim() ? Number(input.weightKg.replace(',', '.')) : undefined

  return {
    name: input.name,
    species: input.species,
    breed: input.breed,
    size: input.size,
    age: formatPetAge(input.birthDate),
    birthDate: input.birthDate,
    weightKg: weight,
    color: input.color.trim(),
    microchip: input.microchip.trim(),
    gender: input.gender,
    isNeutered: input.isNeutered,
    isVaccinated: input.isVaccinated,
    vaccineCardUrl: input.vaccineCardUrl,
    vaccinations: input.filledVaccinations.map((item) => ({
      id: item.id,
      vaccineName: item.vaccineName.trim(),
      appliedOn: item.appliedOn,
      nextDueOn: item.nextDueOn || undefined,
      batchCode: item.batchCode.trim(),
      veterinarianName: item.veterinarianName.trim(),
    })),
    healthDeclaredAt: new Date().toISOString(),
    healthDeclarationVersion: PET_HEALTH_DECLARATION_VERSION,
    vetClinic: input.vetClinic,
    behaviorTags: input.selectedTags,
    energyLevel: input.energyLevel,
    specialNeeds: input.specialNeeds.trim() || undefined,
    fearsAndTriggers: input.fearsAndTriggers.trim() || undefined,
    emergencyContact: {
      name: input.emergencyName,
      phone: input.emergencyPhone,
      relationship: input.emergencyRelation,
    },
    photo: input.photo,
  }
}
