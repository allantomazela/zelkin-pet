import type { PetSpecies } from '@/types'

export const PET_HEALTH_DECLARATION_VERSION = '2026-12-26'

export const PET_HEALTH_DECLARATION_TEXT =
  'Declaro que as informações do pet e da carteirinha de vacinação são verdadeiras. Assumo a responsabilidade por esses dados, inclusive sob as leis aplicáveis, e estou ciente de que informação falsa pode impedir reservas e levar à suspensão da conta.'

export interface PetVaccinationDraft {
  id: string
  vaccineName: string
  appliedOn: string
  nextDueOn: string
  batchCode: string
  veterinarianName: string
}

const VACCINE_PRESETS: Record<PetSpecies, string[]> = {
  cachorro: ['V8 / V10', 'Antirrábica', 'Gripe canina', 'Giárdia'],
  gato: ['V3 / V4 / V5', 'Antirrábica'],
  ave: ['Vacinas da espécie'],
  reptil: ['Vacinas da espécie'],
  equino: ['Vacinas da espécie', 'Antirrábica'],
  suino: ['Vacinas da espécie'],
  roedor: ['Vacinas da espécie'],
  peixe: ['Cuidados sanitários'],
  outro: ['Vacinas da espécie', 'Antirrábica'],
}

export function vaccinePresetsForSpecies(species: PetSpecies) {
  return VACCINE_PRESETS[species]
}

export function createVaccinationDraft(vaccineName = ''): PetVaccinationDraft {
  return {
    id: crypto.randomUUID(),
    vaccineName,
    appliedOn: '',
    nextDueOn: '',
    batchCode: '',
    veterinarianName: '',
  }
}

export function isVaccinationCurrent(nextDueOn?: string | null, now = new Date()) {
  if (!nextDueOn) return true
  return nextDueOn >= now.toISOString().slice(0, 10)
}

export function derivePetVaccinated(
  vaccinations: Array<{ nextDueOn?: string | null }>,
  hasCardFile: boolean,
) {
  if (vaccinations.length === 0) return hasCardFile
  return vaccinations.every((item) => isVaccinationCurrent(item.nextDueOn))
}
