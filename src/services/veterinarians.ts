import { requireSupabase } from '@/lib/requireSupabase'
import { normalizeDigits } from '@/lib/cpf'
import { normalizeCrmvNumber, normalizeAcceptedSpecies } from '@/lib/veterinarian'
import type { PetSpecies, VeterinarianListing } from '@/types'

export interface VeterinarianListingRow {
  user_id: string
  display_name: string
  clinic_name: string
  crmv_number: string
  crmv_state: string
  phone: string
  whatsapp: string
  city: string
  state: string
  neighborhood: string
  bio: string
  accepted_species: string[] | null
  offers_emergency: boolean
  offers_24h: boolean
  home_visits: boolean
  listing_status: 'active' | 'paused'
}

export interface VetRegistrationInput {
  legalName: string
  cpf: string
  crmvNumber: string
  crmvState: string
  clinicName: string
  phone: string
  whatsapp: string
  cep: string
  street: string
  addressNumber: string
  complement: string
  neighborhood: string
  city: string
  state: string
  bio: string
  acceptedSpecies: PetSpecies[]
  offersEmergency: boolean
  offers24h: boolean
  homeVisits: boolean
  declaredResponsibility: boolean
  acceptedTerms: boolean
}

export function mapVeterinarianListing(row: VeterinarianListingRow): VeterinarianListing {
  return {
    userId: row.user_id,
    displayName: row.display_name,
    clinicName: row.clinic_name,
    crmvNumber: row.crmv_number,
    crmvState: row.crmv_state,
    phone: row.phone,
    whatsapp: row.whatsapp,
    city: row.city,
    state: row.state,
    neighborhood: row.neighborhood,
    bio: row.bio,
    acceptedSpecies: normalizeAcceptedSpecies(row.accepted_species),
    offersEmergency: row.offers_emergency,
    offers24h: row.offers_24h,
    homeVisits: row.home_visits,
    listingStatus: row.listing_status,
  }
}

export async function listPublicVeterinarians() {
  const { data, error } = await requireSupabase()
    .from('veterinarian_listings')
    .select('*')
    .eq('listing_status', 'active')
    .order('state')
    .order('city')
    .order('display_name')
  if (error) throw new Error(error.message)
  return ((data ?? []) as VeterinarianListingRow[]).map(mapVeterinarianListing)
}

export async function findVeterinarianById(userId: string) {
  const { data, error } = await requireSupabase()
    .from('veterinarian_listings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapVeterinarianListing(data as VeterinarianListingRow) : null
}

export async function loadOwnVeterinarianListing(userId: string) {
  return findVeterinarianById(userId)
}

export async function saveVetRegistration(userId: string, input: VetRegistrationInput) {
  const now = new Date().toISOString()
  const { data, error } = await requireSupabase()
    .from('profile_private')
    .update({
      vet_legal_name: input.legalName.trim(),
      vet_cpf: normalizeDigits(input.cpf) || null,
      vet_crmv_number: normalizeCrmvNumber(input.crmvNumber),
      vet_crmv_state: input.crmvState.trim().toUpperCase(),
      vet_clinic_name: input.clinicName.trim(),
      vet_phone: normalizeDigits(input.phone),
      vet_whatsapp: normalizeDigits(input.whatsapp),
      vet_cep: normalizeDigits(input.cep),
      vet_street: input.street.trim(),
      vet_address_number: input.addressNumber.trim(),
      vet_complement: input.complement.trim(),
      vet_neighborhood: input.neighborhood.trim(),
      vet_city: input.city.trim(),
      vet_state: input.state.trim().toUpperCase(),
      vet_bio: input.bio.trim(),
      vet_accepted_species: input.acceptedSpecies,
      vet_offers_emergency: input.offersEmergency,
      vet_offers_24h: input.offers24h,
      vet_home_visits: input.homeVisits,
      declared_vet_responsibility_at: input.declaredResponsibility ? now : null,
      accepted_vet_terms_at: input.acceptedTerms ? now : null,
    })
    .eq('user_id', userId)
    .select('user_id')
  if (error) throw new Error(error.message)
  if (!data?.length) {
    throw new Error('Não foi possível gravar o cadastro de veterinário.')
  }
}

export async function submitVetRegistration() {
  const { data, error } = await requireSupabase().rpc('submit_vet_registration')
  if (error) throw new Error(error.message)
  return data as { status: string; flags: string[] }
}

export async function updateOwnVeterinarianListing(
  userId: string,
  patch: Partial<Pick<VeterinarianListing, 'phone' | 'whatsapp' | 'bio' | 'offersEmergency' | 'offers24h' | 'homeVisits' | 'listingStatus'>>,
) {
  const payload: Record<string, unknown> = {}
  if (patch.phone !== undefined) payload.phone = normalizeDigits(patch.phone)
  if (patch.whatsapp !== undefined) payload.whatsapp = normalizeDigits(patch.whatsapp)
  if (patch.bio !== undefined) payload.bio = patch.bio.trim()
  if (patch.offersEmergency !== undefined) payload.offers_emergency = patch.offersEmergency
  if (patch.offers24h !== undefined) payload.offers_24h = patch.offers24h
  if (patch.homeVisits !== undefined) payload.home_visits = patch.homeVisits
  if (patch.listingStatus !== undefined) payload.listing_status = patch.listingStatus

  const { error } = await requireSupabase()
    .from('veterinarian_listings')
    .update(payload)
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
}
