import type { AddressFormValue } from '@/components/registration/AddressFields'
import { isValidCpf, normalizeDigits } from '@/lib/cpf'
import {
  contactErrors,
  hostRulesErrors,
  identityErrors,
  isAdultBirthDate,
  isValidPixKey,
  looksLikeFullName,
} from '@/lib/registrationRules'

export function publicProfileErrors(displayName: string, bio: string) {
  const errors: Record<string, string> = {}
  if (displayName.trim().length < 2) errors.displayName = 'Informe o nome de exibição.'
  if (bio.trim().length > 500) errors.bio = 'A bio deve ter no máximo 500 caracteres.'
  return errors
}

export function tutorProfileErrors(input: {
  legalName: string
  cpf: string
  birthDate: string
  address: AddressFormValue
  hasIdFront: boolean
  hasSelfie: boolean
  acceptedTerms: boolean
  acceptedPrivacy: boolean
  declaredTruth: boolean
}) {
  const errors = {
    ...identityErrors(input),
    ...contactErrors(input.address),
  }
  if (!input.hasIdFront) errors.idFront = 'Envie a foto do documento.'
  if (!input.hasSelfie) errors.selfie = 'Envie a selfie com o documento.'
  if (!input.acceptedTerms || !input.acceptedPrivacy || !input.declaredTruth) {
    errors.consents = 'Aceite os três itens para concluir o cadastro.'
  }
  return errors
}

export function tutorDraftErrors(input: { legalName: string; cpf: string; birthDate: string }) {
  const errors: Record<string, string> = {}
  if (input.legalName.trim() && !looksLikeFullName(input.legalName)) {
    errors.legalName = 'Informe o nome completo, sem números.'
  }
  if (normalizeDigits(input.cpf) && !isValidCpf(input.cpf)) errors.cpf = 'CPF inválido.'
  if (input.birthDate && !isAdultBirthDate(input.birthDate)) {
    errors.birthDate = 'É preciso ter 18 anos ou mais.'
  }
  return errors
}

export function hostProfileErrors(input: {
  address: AddressFormValue
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  houseRules: string
  declaredResponsibility: boolean
  pixKeyType: string
  pixKey: string
  hasProof: boolean
}) {
  const errors = {
    ...contactErrors(input.address),
    ...hostRulesErrors(input),
  }
  if (!input.hasProof) errors.proof = 'Envie o comprovante de endereço.'
  if (!isValidPixKey(input.pixKeyType, input.pixKey)) errors.pixKey = 'Informe uma chave Pix válida.'
  return errors
}

export function isTutorReadyToSubmit(errors: Record<string, string>) {
  return Object.keys(errors).length === 0
}
