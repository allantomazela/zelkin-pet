import { isValidCpf, normalizeDigits } from '@/lib/cpf'
import { isValidBrazilPhone } from '@/lib/brazilPhone'

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  '10minutemail.com',
  'guerrillamail.com',
  'tempmail.com',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
  'getnada.com',
])

export function isAdultBirthDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const birth = new Date(`${value}T00:00:00`)
  if (Number.isNaN(birth.getTime())) return false
  const today = new Date()
  const adultDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
  const oldestDate = new Date(today.getFullYear() - 120, today.getMonth(), today.getDate())
  return birth <= adultDate && birth >= oldestDate
}

export function looksLikeFullName(value: string) {
  const name = value.trim()
  return name.length >= 5 && /[A-Za-zÀ-ÿ]+(?:\s+[A-Za-zÀ-ÿ]+)+/.test(name) && !/\d/.test(name)
}

export function isValidCep(value: string) {
  return /^\d{8}$/.test(normalizeDigits(value))
}

export function formatCep(value: string) {
  return normalizeDigits(value).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2')
}

export function isDisposableEmail(email: string) {
  return DISPOSABLE_DOMAINS.has(email.split('@')[1]?.toLowerCase() ?? '')
}

export function isStrongPassword(password: string) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
}

export function identityErrors(input: { legalName: string; cpf: string; birthDate: string }) {
  const errors: Record<string, string> = {}
  if (!looksLikeFullName(input.legalName)) {
    errors.legalName = 'Informe o nome completo, sem números.'
  }
  if (!isValidCpf(input.cpf)) errors.cpf = 'CPF inválido.'
  if (!isAdultBirthDate(input.birthDate)) {
    errors.birthDate = 'É preciso ter 18 anos ou mais.'
  }
  return errors
}

export function isValidPixKey(type: string, key: string) {
  if (type === 'cpf') return isValidCpf(key)
  if (type === 'email') return key.includes('@') && key.trim().length >= 6
  if (type === 'phone') return isValidBrazilPhone(key)
  if (type === 'random') return key.trim().length >= 32
  return false
}

export function hostRulesErrors(input: {
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  houseRules: string
  declaredResponsibility: boolean
}) {
  const errors: Record<string, string> = {}
  if (input.emergencyName.trim().length < 3) errors.emergencyName = 'Informe o contato de emergência.'
  if (!isValidBrazilPhone(input.emergencyPhone)) {
    errors.emergencyPhone = 'Informe um telefone de emergência válido.'
  }
  if (input.emergencyRelation.trim().length < 3) {
    errors.emergencyRelation = 'Informe o parentesco ou vínculo.'
  }
  if (input.houseRules.trim().length < 20) {
    errors.houseRules = 'Descreva as regras da casa com pelo menos 20 caracteres.'
  }
  if (!input.declaredResponsibility) {
    errors.declaredResponsibility = 'Confirme a declaração de responsabilidade.'
  }
  return errors
}

export function vetIdentityErrors(input: {
  legalName: string
  cpf: string
  crmvNumber: string
  crmvState: string
  clinicName: string
}) {
  const errors: Record<string, string> = {}
  if (!looksLikeFullName(input.legalName)) {
    errors.legalName = 'Informe o nome completo, sem números.'
  }
  if (!isValidCpf(input.cpf)) errors.cpf = 'CPF inválido.'
  if (!/^[0-9]{3,8}$/.test(input.crmvNumber.replace(/\D/g, ''))) {
    errors.crmvNumber = 'Informe o número do CRMV.'
  }
  if (!/^[A-Z]{2}$/.test(input.crmvState)) errors.crmvState = 'Informe a UF do CRMV.'
  if (input.clinicName.trim().length < 2) errors.clinicName = 'Informe a clínica ou consultório.'
  return errors
}

export function vetPracticeErrors(input: {
  acceptedSpecies: string[]
  bio: string
}) {
  const errors: Record<string, string> = {}
  if (input.acceptedSpecies.length === 0) {
    errors.acceptedSpecies = 'Escolha ao menos um tipo de pet atendido.'
  }
  if (input.bio.trim().length < 20) {
    errors.bio = 'Descreva o atendimento com pelo menos 20 caracteres.'
  }
  return errors
}

export function walkerPracticeErrors(input: {
  acceptedSizes: string[]
  bio: string
  maxDogs: number
  durationMinutes: number
  availableWeekdays: boolean
  availableWeekends: boolean
}) {
  const errors: Record<string, string> = {}
  if (input.acceptedSizes.length === 0) {
    errors.acceptedSizes = 'Escolha ao menos um porte de cão.'
  }
  if (!Number.isInteger(input.maxDogs) || input.maxDogs < 1 || input.maxDogs > 6) {
    errors.maxDogs = 'Informe de 1 a 6 cães por passeio.'
  }
  if (![30, 45, 60, 90].includes(input.durationMinutes)) {
    errors.durationMinutes = 'Escolha a duração do passeio.'
  }
  if (!input.availableWeekdays && !input.availableWeekends) {
    errors.availability = 'Marque dias úteis, fins de semana ou os dois.'
  }
  if (input.bio.trim().length < 20) {
    errors.bio = 'Descreva o passeio com pelo menos 20 caracteres.'
  }
  return errors
}

export function contactErrors(input: {
  phone: string
  cep: string
  street: string
  addressNumber: string
  neighborhood: string
  city: string
  state: string
}) {
  const errors: Record<string, string> = {}
  if (!isValidBrazilPhone(input.phone)) errors.phone = 'Informe um telefone brasileiro válido.'
  if (!isValidCep(input.cep)) errors.cep = 'CEP inválido.'
  if (input.street.trim().length < 3) errors.street = 'Informe a rua.'
  if (!input.addressNumber.trim()) errors.addressNumber = 'Informe o número.'
  if (input.neighborhood.trim().length < 2) errors.neighborhood = 'Informe o bairro.'
  if (input.city.trim().length < 2) errors.city = 'Informe a cidade.'
  if (!/^[A-Z]{2}$/.test(input.state)) errors.state = 'Informe a UF.'
  return errors
}
