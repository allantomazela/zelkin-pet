export function validateNewPetStep1(name: string, breed: string, age: string) {
  const errors: Record<string, string> = {}
  if (!name.trim()) errors.name = 'Nome do pet é obrigatório'
  if (!breed.trim()) errors.breed = 'Raça é obrigatória (ex: Vira-lata, Poodle...)'
  if (!age.trim()) errors.age = 'Idade é obrigatória (ex: 2 anos)'
  return errors
}

export function validateNewPetStep2(vetClinic: string) {
  const errors: Record<string, string> = {}
  if (!vetClinic.trim()) errors.vetClinic = 'Clínica habitual é obrigatória para segurança'
  return errors
}

export function validateNewPetStep4(
  emergencyName: string,
  emergencyPhone: string,
  emergencyRelation: string,
) {
  const errors: Record<string, string> = {}
  if (!emergencyName.trim()) errors.emergencyName = 'Nome do contato é obrigatório'
  if (!emergencyPhone.trim()) errors.emergencyPhone = 'Telefone é obrigatório'
  if (!emergencyRelation.trim()) errors.emergencyRelation = 'Parentesco/Relação é obrigatório'
  return errors
}

export function getDefaultPetPhoto(photoUrl: string, _species: string): string {
  if (photoUrl.trim()) return photoUrl.trim()
  return '/brand/logo/simbolo-colorido.svg'
}
