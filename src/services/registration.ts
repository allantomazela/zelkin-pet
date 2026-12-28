import { requireSupabase } from '@/lib/requireSupabase'
import { normalizeDigits } from '@/lib/cpf'
import { registrationError } from '@/lib/registrationFlags'

export interface TutorRegistrationInput {
  legalName: string
  cpf: string
  birthDate: string
  phone: string
  cep: string
  street: string
  addressNumber: string
  complement: string
  neighborhood: string
  city: string
  state: string
  idDocumentType: 'rg' | 'cnh'
  acceptedTerms: boolean
  acceptedPrivacy: boolean
  declaredTruth: boolean
}

export interface HostRegistrationInput {
  hostPhone: string
  hostCep: string
  hostStreet: string
  hostAddressNumber: string
  hostComplement: string
  hostNeighborhood: string
  hostCity: string
  hostState: string
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  houseRules: string
  pixKeyType: 'cpf' | 'email' | 'phone' | 'random'
  pixKey: string
  declaredResponsibility: boolean
}

export interface RegistrationSubmitResult {
  status: string
  flags: string[]
}

export async function loadOwnPrivateProfile(userId: string) {
  const { data, error } = await requireSupabase()
    .from('profile_private')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data
}

export async function loadOwnDocuments(userId: string) {
  const { data, error } = await requireSupabase()
    .from('profile_documents')
    .select('kind, storage_path')
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function saveTutorRegistration(userId: string, input: TutorRegistrationInput) {
  const now = new Date().toISOString()
  const { error } = await requireSupabase().from('profile_private').upsert({
    user_id: userId,
    legal_name: input.legalName.trim(),
    cpf: normalizeDigits(input.cpf) || null,
    birth_date: input.birthDate || null,
    phone: normalizeDigits(input.phone),
    cep: normalizeDigits(input.cep),
    street: input.street.trim(),
    address_number: input.addressNumber.trim(),
    complement: input.complement.trim(),
    neighborhood: input.neighborhood.trim(),
    city: input.city.trim(),
    state: input.state.trim().toUpperCase(),
    id_document_type: input.idDocumentType,
    accepted_terms_at: input.acceptedTerms ? now : null,
    accepted_privacy_at: input.acceptedPrivacy ? now : null,
    declared_truth_at: input.declaredTruth ? now : null,
  })
  if (error) throw registrationError(error)
}

export async function saveHostRegistration(userId: string, input: HostRegistrationInput) {
  const { data, error } = await requireSupabase()
    .from('profile_private')
    .update({
    host_phone: normalizeDigits(input.hostPhone),
    host_cep: normalizeDigits(input.hostCep),
    host_street: input.hostStreet.trim(),
    host_address_number: input.hostAddressNumber.trim(),
    host_complement: input.hostComplement.trim(),
    host_neighborhood: input.hostNeighborhood.trim(),
    host_city: input.hostCity.trim(),
    host_state: input.hostState.trim().toUpperCase(),
    host_emergency_name: input.emergencyName.trim(),
    host_emergency_phone: normalizeDigits(input.emergencyPhone),
    host_emergency_relation: input.emergencyRelation.trim(),
    house_rules: input.houseRules.trim(),
    pix_key_type: input.pixKeyType,
    pix_key: input.pixKey.trim(),
    declared_host_responsibility_at: input.declaredResponsibility ? new Date().toISOString() : null,
    })
    .eq('user_id', userId)
    .select('user_id')
  if (error) throw registrationError(error)
  if (!data?.length) {
    throw new Error('Conclua o cadastro de tutor antes de se tornar anfitrião.')
  }
}

export async function saveProfileDocument(
  userId: string,
  kind: 'id_front' | 'selfie' | 'proof_of_address' | 'crmv_card',
  storagePath: string,
) {
  const { error } = await requireSupabase().from('profile_documents').upsert(
    { user_id: userId, kind, storage_path: storagePath },
    { onConflict: 'user_id,kind' },
  )
  if (error) throw new Error(error.message)
}

export async function submitTutorRegistration() {
  const { data, error } = await requireSupabase().rpc('submit_tutor_registration')
  if (error) throw new Error(error.message)
  return data as RegistrationSubmitResult
}

export async function submitHostRegistration() {
  const { data, error } = await requireSupabase().rpc('submit_host_registration')
  if (error) throw new Error(error.message)
  return data as RegistrationSubmitResult
}

export async function listPendingReviewContacts() {
  const { data, error } = await requireSupabase().rpc('list_pending_review_contacts')
  if (error) throw new Error(error.message)
  return (data ?? []) as Array<{ user_id: string; email: string }>
}

export async function listPendingRegistrationReviews() {
  const { data, error } = await requireSupabase()
    .from('registration_reviews')
    .select('id, user_id, persona, status, risk_flags, created_at')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function reviewRegistration(reviewId: string, approve: boolean, notes: string) {
  const { error } = await requireSupabase().rpc('review_registration', {
    p_review_id: reviewId,
    p_approve: approve,
    p_notes: notes,
  })
  if (error) throw registrationError(error)
}

export async function createKycSignedUrl(path: string) {
  const { data, error } = await requireSupabase()
    .storage.from('kyc-documents')
    .createSignedUrl(path, 120)
  if (error) throw new Error(error.message)
  return data.signedUrl
}
