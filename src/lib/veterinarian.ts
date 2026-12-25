import { getWhatsAppHref } from '@/lib/siteContact'
import { ALL_PET_SPECIES, isPetSpecies } from '@/lib/petSpecies'
import { normalizeDigits } from '@/lib/cpf'
import type { PetSpecies } from '@/types'

export const FREE_VET_SUMMARY =
  'O cadastro de veterinário no Zelkin Pet é gratuito. Não há mensalidade nem comissão. A presença de profissionais verificados aumenta a segurança de tutores e anfitriões.'

export function normalizeCrmvNumber(value: string) {
  return normalizeDigits(value).slice(0, 8)
}

export function isValidCrmvNumber(value: string) {
  return /^[0-9]{3,8}$/.test(normalizeCrmvNumber(value))
}

export function normalizeAcceptedSpecies(values: string[] | null | undefined): PetSpecies[] {
  const unique = Array.from(new Set((values ?? []).filter(isPetSpecies)))
  return unique.length > 0 ? unique : [...ALL_PET_SPECIES]
}

export function getVeterinarianWhatsAppHref(whatsapp: string, phone: string) {
  return getWhatsAppHref(whatsapp || phone)
}

export function getVeterinarianPhoneHref(phone: string) {
  const digits = normalizeDigits(phone)
  return digits ? `tel:+55${digits}` : ''
}
