import { requireSupabase } from '@/lib/requireSupabase'
import { normalizeDigits } from '@/lib/cpf'
import { isWalkDuration, normalizeAcceptedSizes } from '@/lib/dogWalker'
import type { DogWalkerListing, PetSize } from '@/types'

export interface DogWalkerListingRow {
  user_id: string
  display_name: string
  phone: string
  whatsapp: string
  city: string
  state: string
  neighborhood: string
  bio: string
  accepted_sizes: string[] | null
  max_dogs: number
  duration_minutes: number
  available_weekdays: boolean
  available_weekends: boolean
  offers_pickup: boolean
  listing_status: 'active' | 'paused'
  rating?: number | string | null
  reviews_count?: number | null
}

export interface WalkerRegistrationInput {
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
  acceptedSizes: PetSize[]
  maxDogs: number
  durationMinutes: number
  availableWeekdays: boolean
  availableWeekends: boolean
  offersPickup: boolean
  declaredResponsibility: boolean
  acceptedTerms: boolean
}

export function mapDogWalkerListing(row: DogWalkerListingRow): DogWalkerListing {
  return {
    userId: row.user_id,
    displayName: row.display_name,
    phone: row.phone,
    whatsapp: row.whatsapp,
    city: row.city,
    state: row.state,
    neighborhood: row.neighborhood,
    bio: row.bio,
    acceptedSizes: normalizeAcceptedSizes(row.accepted_sizes),
    maxDogs: row.max_dogs,
    durationMinutes: isWalkDuration(row.duration_minutes) ? row.duration_minutes : 30,
    availableWeekdays: row.available_weekdays,
    availableWeekends: row.available_weekends,
    offersPickup: row.offers_pickup,
    listingStatus: row.listing_status,
    rating: row.rating == null ? 0 : Number(row.rating),
    reviewsCount: row.reviews_count ?? 0,
  }
}

export async function listPublicDogWalkers() {
  const { data, error } = await requireSupabase()
    .from('dog_walker_listings')
    .select('*')
    .eq('listing_status', 'active')
    .order('state')
    .order('city')
    .order('display_name')
  if (error) throw new Error(error.message)
  return ((data ?? []) as DogWalkerListingRow[]).map(mapDogWalkerListing)
}

export async function findDogWalkerById(userId: string) {
  const { data, error } = await requireSupabase()
    .from('dog_walker_listings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapDogWalkerListing(data as DogWalkerListingRow) : null
}

export async function loadOwnDogWalkerListing(userId: string) {
  return findDogWalkerById(userId)
}

export async function saveWalkerRegistration(userId: string, input: WalkerRegistrationInput) {
  const now = new Date().toISOString()
  const { data, error } = await requireSupabase()
    .from('profile_private')
    .update({
      walker_phone: normalizeDigits(input.phone),
      walker_whatsapp: normalizeDigits(input.whatsapp),
      walker_cep: normalizeDigits(input.cep),
      walker_street: input.street.trim(),
      walker_address_number: input.addressNumber.trim(),
      walker_complement: input.complement.trim(),
      walker_neighborhood: input.neighborhood.trim(),
      walker_city: input.city.trim(),
      walker_state: input.state.trim().toUpperCase(),
      walker_bio: input.bio.trim(),
      walker_accepted_sizes: input.acceptedSizes,
      walker_max_dogs: input.maxDogs,
      walker_duration_minutes: input.durationMinutes,
      walker_weekdays: input.availableWeekdays,
      walker_weekends: input.availableWeekends,
      walker_offers_pickup: input.offersPickup,
      declared_walker_responsibility_at: input.declaredResponsibility ? now : null,
      accepted_walker_terms_at: input.acceptedTerms ? now : null,
    })
    .eq('user_id', userId)
    .select('user_id')
  if (error) throw new Error(error.message)
  if (!data?.length) {
    throw new Error('Conclua o cadastro de identidade antes de se tornar dog walker.')
  }
}

export async function submitWalkerRegistration() {
  const { data, error } = await requireSupabase().rpc('submit_walker_registration')
  if (error) throw new Error(error.message)
  return data as { status: string; flags: string[] }
}

export async function updateOwnDogWalkerListing(
  userId: string,
  patch: Partial<
    Pick<
      DogWalkerListing,
      'phone' | 'whatsapp' | 'bio' | 'offersPickup' | 'availableWeekdays' | 'availableWeekends' | 'listingStatus'
    >
  >,
) {
  const payload: Record<string, unknown> = {}
  if (patch.phone !== undefined) payload.phone = normalizeDigits(patch.phone)
  if (patch.whatsapp !== undefined) payload.whatsapp = normalizeDigits(patch.whatsapp)
  if (patch.bio !== undefined) payload.bio = patch.bio.trim()
  if (patch.offersPickup !== undefined) payload.offers_pickup = patch.offersPickup
  if (patch.availableWeekdays !== undefined) payload.available_weekdays = patch.availableWeekdays
  if (patch.availableWeekends !== undefined) payload.available_weekends = patch.availableWeekends
  if (patch.listingStatus !== undefined) payload.listing_status = patch.listingStatus

  const { error } = await requireSupabase()
    .from('dog_walker_listings')
    .update(payload)
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
}
