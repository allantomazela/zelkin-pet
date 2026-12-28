import type { PetSize } from '@/types'
import { getVeterinarianPhoneHref, getVeterinarianWhatsAppHref } from '@/lib/veterinarian'

export const FREE_WALKER_SUMMARY =
  'O cadastro de dog walker no Zelkin Pet é gratuito. O próprio sistema confere a identidade já aprovada e os dados do serviço antes de publicar o perfil.'

export const PET_SIZE_OPTIONS: { id: PetSize; description: string }[] = [
  { id: 'Pequeno', description: 'Até 10kg' },
  { id: 'Médio', description: '11kg a 25kg' },
  { id: 'Grande', description: 'Mais de 25kg' },
]

export const WALK_DURATION_OPTIONS = [30, 45, 60, 90] as const

export type WalkDurationMinutes = (typeof WALK_DURATION_OPTIONS)[number]

const PET_SIZE_SET = new Set<string>(PET_SIZE_OPTIONS.map((option) => option.id))

export function isPetSize(value: string): value is PetSize {
  return PET_SIZE_SET.has(value)
}

export function normalizeAcceptedSizes(values: string[] | null | undefined): PetSize[] {
  return Array.from(new Set((values ?? []).filter(isPetSize)))
}

export function isWalkDuration(value: number): value is WalkDurationMinutes {
  return (WALK_DURATION_OPTIONS as readonly number[]).includes(value)
}

export function getDogWalkerWhatsAppHref(whatsapp: string, phone: string) {
  return getVeterinarianWhatsAppHref(whatsapp, phone)
}

export function getDogWalkerPhoneHref(phone: string) {
  return getVeterinarianPhoneHref(phone)
}

export function describeWalkerAvailability(weekdays: boolean, weekends: boolean) {
  if (weekdays && weekends) return 'Dias úteis e fins de semana'
  if (weekdays) return 'Dias úteis'
  if (weekends) return 'Fins de semana'
  return 'Disponibilidade a combinar'
}
