import type { AddressFormValue } from '@/components/registration/AddressFields'
import { addressFromPrivate } from '@/lib/emptyAddress'

export interface PrivateProfileRow {
  legal_name?: string | null
  cpf?: string | null
  birth_date?: string | null
  phone?: string | null
  cep?: string | null
  street?: string | null
  address_number?: string | null
  complement?: string | null
  neighborhood?: string | null
  city?: string | null
  state?: string | null
  id_document_type?: string | null
  accepted_terms_at?: string | null
  accepted_privacy_at?: string | null
  declared_truth_at?: string | null
  host_phone?: string | null
  host_cep?: string | null
  host_street?: string | null
  host_address_number?: string | null
  host_complement?: string | null
  host_neighborhood?: string | null
  host_city?: string | null
  host_state?: string | null
  host_emergency_name?: string | null
  host_emergency_phone?: string | null
  host_emergency_relation?: string | null
  house_rules?: string | null
  declared_host_responsibility_at?: string | null
  pix_key_type?: string | null
  pix_key?: string | null
}

export interface LoadedProfileForm {
  legalName: string
  cpf: string
  birthDate: string
  tutorAddress: AddressFormValue
  idDocumentType: 'rg' | 'cnh'
  acceptedTerms: boolean
  acceptedPrivacy: boolean
  declaredTruth: boolean
  hostAddress: AddressFormValue
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  houseRules: string
  declaredResponsibility: boolean
  pixKeyType: 'cpf' | 'email' | 'phone' | 'random'
  pixKey: string
}

export function mapPrivateProfileToForm(profile: PrivateProfileRow | null): LoadedProfileForm | null {
  if (!profile) return null
  const pixKeyType = ['cpf', 'email', 'phone', 'random'].includes(profile.pix_key_type ?? '')
    ? (profile.pix_key_type as LoadedProfileForm['pixKeyType'])
    : 'cpf'

  return {
    legalName: profile.legal_name ?? '',
    cpf: profile.cpf ?? '',
    birthDate: profile.birth_date ?? '',
    tutorAddress: addressFromPrivate(
      profile.phone,
      profile.cep,
      profile.street,
      profile.address_number,
      profile.complement,
      profile.neighborhood,
      profile.city,
      profile.state,
    ),
    idDocumentType: profile.id_document_type === 'cnh' ? 'cnh' : 'rg',
    acceptedTerms: Boolean(profile.accepted_terms_at),
    acceptedPrivacy: Boolean(profile.accepted_privacy_at),
    declaredTruth: Boolean(profile.declared_truth_at),
    hostAddress: addressFromPrivate(
      profile.host_phone,
      profile.host_cep,
      profile.host_street,
      profile.host_address_number,
      profile.host_complement,
      profile.host_neighborhood,
      profile.host_city,
      profile.host_state,
    ),
    emergencyName: profile.host_emergency_name ?? '',
    emergencyPhone: profile.host_emergency_phone ?? '',
    emergencyRelation: profile.host_emergency_relation ?? '',
    houseRules: profile.house_rules ?? '',
    declaredResponsibility: Boolean(profile.declared_host_responsibility_at),
    pixKeyType,
    pixKey: profile.pix_key ?? '',
  }
}
