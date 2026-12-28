import { requireSupabase } from '@/lib/requireSupabase'
import { toPetRow, toVaccinationRows } from '@/services/petPayload'
import type {
  Booking,
  DailyLogEntry,
  Listing,
  Pet,
  ReviewRatingHostToTutor,
  ReviewRatingTutorToHost,
} from '@/types'

export async function insertPet(ownerId: string, pet: Omit<Pet, 'id' | 'ownerId'>) {
  const client = requireSupabase()
  const { data, error } = await client
    .from('pets')
    .insert({ owner_id: ownerId, ...toPetRow(pet) })
    .select('id')
    .single()
  if (error) throw new Error(error.message)

  if (pet.vaccinations.length > 0) {
    const { error: vaccineError } = await client
      .from('pet_vaccinations')
      .insert(toVaccinationRows(String(data.id), pet.vaccinations))
    if (vaccineError) throw new Error(vaccineError.message)
  }
}

export async function patchPet(id: string, pet: Partial<Pet>) {
  const client = requireSupabase()
  const payload = toPetRow(pet)
  if (Object.keys(payload).length > 0) {
    const { error } = await client.from('pets').update(payload).eq('id', id)
    if (error) throw new Error(error.message)
  }

  if (pet.vaccinations) {
    const { error: deleteError } = await client.from('pet_vaccinations').delete().eq('pet_id', id)
    if (deleteError) throw new Error(deleteError.message)
    if (pet.vaccinations.length > 0) {
      const { error: vaccineError } = await client
        .from('pet_vaccinations')
        .insert(toVaccinationRows(id, pet.vaccinations))
      if (vaccineError) throw new Error(vaccineError.message)
    }
  }
}

export async function removePet(id: string) {
  const { error } = await requireSupabase().from('pets').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function insertListing(
  hostId: string,
  listing: Omit<Listing, 'id' | 'hostId' | 'rating' | 'reviewsCount' | 'calendarBlockedDates'>,
) {
  const { error } = await requireSupabase().from('listings').insert({
    host_id: hostId,
    title: listing.title,
    description: listing.description,
    space_type: listing.spaceType,
    city: listing.address.city,
    state: listing.address.state,
    neighborhood: listing.address.neighborhood,
    street: listing.address.street ?? null,
    price_per_night: listing.pricePerNight,
    cleaning_fee: listing.cleaningFee,
    service_fee_percent: listing.serviceFeePercent,
    security_deposit: listing.securityDeposit,
    photos: listing.photos,
    amenities: listing.amenities,
    max_pets: listing.rules.maxPets,
    allowed_sizes: listing.rules.allowedSizes,
    accepted_species: listing.rules.acceptedSpecies,
    accepts_females_in_heat: listing.rules.acceptsFemalesInHeat,
    accepts_non_neutered: listing.rules.acceptsNonNeutered,
    accepts_puppies: listing.rules.acceptsPuppies,
    fence_height_meters: listing.rules.fenceHeightMeters,
    has_window_nets: listing.rules.hasWindowNets,
    no_toxic_plants: listing.rules.noToxicPlants,
    cancellation_policy: listing.cancellationPolicy,
    is_instant_book: listing.isInstantBook,
    status: listing.status,
    features: listing.features,
  })
  if (error) throw new Error(error.message)
}

export async function setListingStatus(listingId: string, status: Listing['status']) {
  const { error } = await requireSupabase().from('listings').update({ status }).eq('id', listingId)
  if (error) throw new Error(error.message)
}

export async function toggleBlockedDate(listingId: string, dateStr: string, blocked: boolean) {
  const client = requireSupabase()
  const query = blocked
    ? client.from('listing_blocked_dates').delete().eq('listing_id', listingId).eq('blocked_date', dateStr)
    : client.from('listing_blocked_dates').insert({ listing_id: listingId, blocked_date: dateStr })
  const { error } = await query
  if (error) throw new Error(error.message)
}

export async function insertBooking(booking: Omit<Booking, 'id' | 'createdAt'>): Promise<string> {
  const { data, error } = await requireSupabase().rpc('create_booking', {
    p_listing_id: booking.listingId,
    p_check_in: booking.checkIn,
    p_check_out: booking.checkOut,
    p_pet_ids: booking.petIds?.length ? booking.petIds : [booking.petId],
    p_health_instructions: booking.healthInstructions ?? null,
  })
  if (error || !data) throw new Error(error?.message ?? 'Não foi possível criar a reserva.')
  return data as string
}

export async function setBookingStatus(
  bookingId: string,
  status: Booking['status'],
  rejectionReason?: string,
) {
  const { error } = await requireSupabase()
    .from('bookings')
    .update({ status, rejection_reason: rejectionReason ?? null })
    .eq('id', bookingId)
  if (error) throw new Error(error.message)
}

export async function insertMessage(bookingId: string, senderId: string, text: string) {
  const { error } = await requireSupabase().from('messages').insert({
    booking_id: bookingId,
    sender_id: senderId,
    body: text,
  })
  if (error) throw new Error(error.message)
}

export async function insertDailyLog(
  hostId: string,
  bookingId: string,
  entry: Omit<DailyLogEntry, 'id' | 'bookingId' | 'timestamp'>,
) {
  const client = requireSupabase()
  const { data, error } = await client
    .from('daily_logs')
    .insert({
      booking_id: bookingId,
      host_id: hostId,
      log_date: entry.date,
      photo_url: entry.photo,
      notes: entry.notes,
      mood: entry.mood,
      feeding: entry.feeding,
      medication: entry.medication ?? null,
      walks: entry.walks ?? null,
    })
    .select('id')
    .single()
  if (error || !data) throw new Error(error?.message ?? 'Não foi possível publicar o diário.')

  const { error: messageError } = await client.from('messages').insert({
    booking_id: bookingId,
    sender_id: hostId,
    body: `Novo Diário de Bordo publicado (${entry.date})`,
    daily_log_id: data.id,
  })
  if (messageError) throw new Error(messageError.message)
}

export async function completeStayCheckIn(bookingId: string, notes?: string, photo?: string) {
  const { error } = await requireSupabase()
    .from('bookings')
    .update({
      status: 'in_progress',
      check_in_completed: true,
      check_in_notes: notes ?? 'Check-in registrado.',
      check_in_photo_url: photo ?? null,
      check_in_completed_at: new Date().toISOString(),
    })
    .eq('id', bookingId)
  if (error) throw new Error(error.message)
}

export async function completeStayCheckOut(bookingId: string, notes?: string) {
  const { error } = await requireSupabase()
    .from('bookings')
    .update({
      status: 'completed',
      check_out_completed: true,
      deposit_released: true,
      check_out_notes: notes ?? 'Check-out finalizado. Caução de segurança liberada.',
      check_out_completed_at: new Date().toISOString(),
    })
    .eq('id', bookingId)
  if (error) throw new Error(error.message)
}

export async function submitBookingReview(
  bookingId: string,
  ratings: ReviewRatingTutorToHost | ReviewRatingHostToTutor,
  comment: string,
) {
  const { error } = await requireSupabase().rpc('submit_booking_review', {
    p_booking_id: bookingId,
    p_ratings: ratings,
    p_comment: comment,
  })
  if (error) throw new Error(error.message)
}
