import type { AddressFormValue } from '@/components/registration/AddressFields'
import { isValidBrazilPhone } from '@/lib/brazilPhone'
import { isWalkDuration, normalizeAcceptedSizes } from '@/lib/dogWalker'
import { addressFromPrivate } from '@/lib/emptyAddress'
import {
  contactErrors,
  vetIdentityErrors,
  vetPracticeErrors,
  walkerPracticeErrors,
} from '@/lib/registrationRules'
import { normalizeAcceptedSpecies } from '@/lib/veterinarian'
import type { WalkerRegistrationInput } from '@/services/dogWalkers'
import type { loadOwnPrivateProfile } from '@/services/registration'
import type { VetRegistrationInput } from '@/services/veterinarians'

export type VetProfileForm = VetRegistrationInput
export type WalkerProfileForm = WalkerRegistrationInput

type PrivateRow = NonNullable<Awaited<ReturnType<typeof loadOwnPrivateProfile>>>

export function mapVetProfileForm(row: PrivateRow): VetProfileForm {
  return {
    legalName: row.vet_legal_name || row.legal_name || '',
    cpf: row.vet_cpf || row.cpf || '',
    crmvNumber: row.vet_crmv_number ?? '',
    crmvState: row.vet_crmv_state ?? '',
    clinicName: row.vet_clinic_name ?? '',
    phone: row.vet_phone ?? '',
    whatsapp: row.vet_whatsapp ?? '',
    cep: row.vet_cep ?? '',
    street: row.vet_street ?? '',
    addressNumber: row.vet_address_number ?? '',
    complement: row.vet_complement ?? '',
    neighborhood: row.vet_neighborhood ?? '',
    city: row.vet_city ?? '',
    state: row.vet_state ?? '',
    bio: row.vet_bio ?? '',
    acceptedSpecies: normalizeAcceptedSpecies(row.vet_accepted_species),
    offersEmergency: Boolean(row.vet_offers_emergency),
    offers24h: Boolean(row.vet_offers_24h),
    homeVisits: Boolean(row.vet_home_visits),
    declaredResponsibility: Boolean(row.declared_vet_responsibility_at),
    acceptedTerms: Boolean(row.accepted_vet_terms_at),
  }
}

export function mapWalkerProfileForm(row: PrivateRow): WalkerProfileForm {
  const sizes = normalizeAcceptedSizes(row.walker_accepted_sizes)
  return {
    phone: row.walker_phone ?? '',
    whatsapp: row.walker_whatsapp ?? '',
    cep: row.walker_cep ?? '',
    street: row.walker_street ?? '',
    addressNumber: row.walker_address_number ?? '',
    complement: row.walker_complement ?? '',
    neighborhood: row.walker_neighborhood ?? '',
    city: row.walker_city ?? '',
    state: row.walker_state ?? '',
    bio: row.walker_bio ?? '',
    acceptedSizes: sizes.length > 0 ? sizes : ['Pequeno', 'Médio', 'Grande'],
    maxDogs: row.walker_max_dogs ?? 1,
    durationMinutes: isWalkDuration(row.walker_duration_minutes) ? row.walker_duration_minutes : 30,
    availableWeekdays: row.walker_weekdays ?? true,
    availableWeekends: Boolean(row.walker_weekends),
    offersPickup: row.walker_offers_pickup ?? true,
    declaredResponsibility: Boolean(row.declared_walker_responsibility_at),
    acceptedTerms: Boolean(row.accepted_walker_terms_at),
  }
}

export function professionalAddress(form: AddressFormValue): AddressFormValue {
  return addressFromPrivate(
    form.phone,
    form.cep,
    form.street,
    form.addressNumber,
    form.complement,
    form.neighborhood,
    form.city,
    form.state,
  )
}

export function professionalContactErrors(address: AddressFormValue, whatsapp: string) {
  const errors = contactErrors(address)
  if (whatsapp.trim() && !isValidBrazilPhone(whatsapp)) {
    errors.whatsapp = 'Informe um WhatsApp válido ou deixe em branco.'
  }
  return errors
}

export function vetProfileErrors(form: VetProfileForm, hasCrmvCard: boolean) {
  const errors = {
    ...vetIdentityErrors(form),
    ...professionalContactErrors(form, form.whatsapp),
    ...vetPracticeErrors(form),
  }
  if (!hasCrmvCard) errors.crmvCard = 'Envie a carteira do CRMV.'
  if (!form.declaredResponsibility || !form.acceptedTerms) {
    errors.consents = 'Confirme a habilitação profissional e aceite os termos.'
  }
  return errors
}

export function walkerProfileErrors(form: WalkerProfileForm) {
  const errors = {
    ...professionalContactErrors(form, form.whatsapp),
    ...walkerPracticeErrors(form),
  }
  if (!form.declaredResponsibility || !form.acceptedTerms) {
    errors.consents = 'Confirme a responsabilidade e aceite os termos.'
  }
  return errors
}

export function hasFormChanges<T>(current: T, saved: T) {
  return JSON.stringify(current) !== JSON.stringify(saved)
}
