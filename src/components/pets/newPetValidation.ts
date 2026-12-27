import type { PetVaccinationDraft } from '@/lib/petVaccines'
import { todayIsoDate } from '@/lib/petAge'

export function validateNewPetStep1(
  name: string,
  breed: string,
  birthDate: string,
  weightKg: string,
) {
  const errors: Record<string, string> = {}
  if (!name.trim()) errors.name = 'Nome do pet é obrigatório'
  if (!breed.trim()) errors.breed = 'Raça é obrigatória (ex: Vira-lata, Poodle...)'
  if (!birthDate) errors.birthDate = 'Informe a data de nascimento'
  if (birthDate && birthDate > todayIsoDate()) errors.birthDate = 'A data de nascimento não pode ser futura'
  if (weightKg.trim()) {
    const weight = Number(weightKg.replace(',', '.'))
    if (!Number.isFinite(weight) || weight <= 0 || weight > 200) {
      errors.weightKg = 'Informe um peso entre 0,1 kg e 200 kg'
    }
  }
  return errors
}

export function validateNewPetStep2(
  vetClinic: string,
  vaccinations: PetVaccinationDraft[],
  hasCardFile: boolean,
) {
  const errors: Record<string, string> = {}
  if (!vetClinic.trim()) errors.vetClinic = 'Clínica habitual é obrigatória para segurança'

  const hasFilledVaccine = vaccinations.some((item) => item.vaccineName.trim() && item.appliedOn)
  if (!hasFilledVaccine && !hasCardFile) {
    errors.vaccines = 'Preencha ao menos uma vacina ou envie a foto da carteirinha'
  }

  vaccinations.forEach((item, index) => {
    if (!item.vaccineName.trim() && !item.appliedOn) return
    if (!item.vaccineName.trim()) errors[`vaccineName-${index}`] = 'Informe o nome da vacina'
    if (item.vaccineName.trim() && item.vaccineName.trim().length < 2) {
      errors[`vaccineName-${index}`] = 'O nome da vacina precisa ter pelo menos 2 letras'
    }
    if (!item.appliedOn) errors[`appliedOn-${index}`] = 'Informe a data da aplicação'
    if (item.appliedOn && item.appliedOn > todayIsoDate()) {
      errors[`appliedOn-${index}`] = 'A data da vacina não pode ser futura'
    }
    if (item.nextDueOn && item.appliedOn && item.nextDueOn < item.appliedOn) {
      errors[`nextDueOn-${index}`] = 'A próxima dose deve ser depois da aplicação'
    }
  })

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

export function validateNewPetStep5(declaredResponsibility: boolean) {
  const errors: Record<string, string> = {}
  if (!declaredResponsibility) {
    errors.declaration = 'Confirme que você se responsabiliza pelos dados informados'
  }
  return errors
}

export function getDefaultPetPhoto(photoUrl: string, _species: string): string {
  if (photoUrl.trim()) return photoUrl.trim()
  return '/brand/logo/simbolo-colorido.svg'
}
