import type { Pet } from '@/types'

export function toPetRow(pet: Omit<Pet, 'id' | 'ownerId'> | Partial<Pet>) {
  const payload: Record<string, unknown> = {}
  if (pet.name !== undefined) payload.name = pet.name
  if (pet.species !== undefined) payload.species = pet.species
  if (pet.breed !== undefined) payload.breed = pet.breed
  if (pet.size !== undefined) payload.size = pet.size
  if (pet.age !== undefined) payload.age = pet.age
  if (pet.birthDate !== undefined) payload.birth_date = pet.birthDate || null
  if (pet.weightKg !== undefined) payload.weight_kg = pet.weightKg ?? null
  if (pet.color !== undefined) payload.color = pet.color ?? ''
  if (pet.microchip !== undefined) payload.microchip = pet.microchip ?? ''
  if (pet.gender !== undefined) payload.gender = pet.gender
  if (pet.isNeutered !== undefined) payload.is_neutered = pet.isNeutered
  if (pet.isVaccinated !== undefined) payload.is_vaccinated = pet.isVaccinated
  if (pet.vaccineCardUrl !== undefined) payload.vaccine_card_url = pet.vaccineCardUrl ?? null
  if (pet.healthDeclaredAt !== undefined) payload.health_declared_at = pet.healthDeclaredAt ?? null
  if (pet.healthDeclarationVersion !== undefined) {
    payload.health_declaration_version = pet.healthDeclarationVersion ?? ''
  }
  if (pet.vetClinic !== undefined) payload.vet_clinic = pet.vetClinic
  if (pet.behaviorTags !== undefined) payload.behavior_tags = pet.behaviorTags
  if (pet.energyLevel !== undefined) payload.energy_level = pet.energyLevel
  if (pet.specialNeeds !== undefined) payload.special_needs = pet.specialNeeds ?? null
  if (pet.fearsAndTriggers !== undefined) payload.fears_and_triggers = pet.fearsAndTriggers ?? null
  if (pet.emergencyContact !== undefined) {
    payload.emergency_contact_name = pet.emergencyContact.name
    payload.emergency_contact_phone = pet.emergencyContact.phone
    payload.emergency_contact_relationship = pet.emergencyContact.relationship
  }
  if (pet.photo !== undefined) payload.photo_url = pet.photo
  return payload
}

export function toVaccinationRows(petId: string, vaccinations: Pet['vaccinations']) {
  return vaccinations.map((item) => ({
    pet_id: petId,
    vaccine_name: item.vaccineName.trim(),
    applied_on: item.appliedOn,
    next_due_on: item.nextDueOn || null,
    batch_code: item.batchCode.trim(),
    veterinarian_name: item.veterinarianName.trim(),
  }))
}
