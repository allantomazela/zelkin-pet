import { requireSupabase } from '@/lib/requireSupabase'
import {
  mapBooking,
  mapDailyLog,
  mapListing,
  mapMessage,
  mapPet,
  mapProfile,
  mapReview,
  type BookingRow,
  type ListingRow,
  type PetRow,
  type ProfileRow,
} from '@/services/mappers'
import type { Booking, ChatMessage, DoubleBlindReview, Listing, Pet, User } from '@/types'

export interface BusyRange {
  listingId: string
  checkIn: string
  checkOut: string
}

export interface AppDataSnapshot {
  users: User[]
  pets: Pet[]
  listings: Listing[]
  bookings: Booking[]
  messages: ChatMessage[]
  reviews: DoubleBlindReview[]
  busyRanges: BusyRange[]
}

export async function loadAppData(userId?: string): Promise<AppDataSnapshot> {
  const client = requireSupabase()

  const [profilesRes, listingsRes, blockedRes, busyRes, reviewsRes] = await Promise.all([
    client.rpc('list_visible_profiles'),
    client.from('listings').select('*'),
    client.from('listing_blocked_dates').select('listing_id, blocked_date'),
    client.rpc('all_listing_busy_ranges'),
    client.rpc('list_visible_reviews'),
  ])

  throwIfError(profilesRes.error)
  throwIfError(listingsRes.error)
  throwIfError(blockedRes.error)
  throwIfError(busyRes.error)
  throwIfError(reviewsRes.error)

  const users = ((profilesRes.data ?? []) as ProfileRow[]).map(mapProfile)
  const blockedByListing = groupBlockedDates(blockedRes.data ?? [])
  const listings = ((listingsRes.data ?? []) as ListingRow[]).map((row) =>
    mapListing(row, blockedByListing.get(row.id) ?? []),
  )
  const reviews = (reviewsRes.data ?? []).map(mapReview)
  const busyRanges = ((busyRes.data ?? []) as Array<{ listing_id: string; check_in: string; check_out: string }>).map(
    (row) => ({
      listingId: row.listing_id,
      checkIn: row.check_in,
      checkOut: row.check_out,
    }),
  )

  if (!userId) {
    return { users, pets: [], listings, bookings: [], messages: [], reviews, busyRanges }
  }

  const [petsRes, bookingsRes] = await Promise.all([
    client.from('pets').select('*, pet_vaccinations(*)'),
    client.from('bookings').select('*'),
  ])
  throwIfError(petsRes.error)
  throwIfError(bookingsRes.error)

  const pets = ((petsRes.data ?? []) as PetRow[]).map(mapPet)
  const bookingRows = (bookingsRes.data ?? []) as BookingRow[]
  const bookingIds = bookingRows.map((row) => row.id)

  const [bookingPetsRes, messagesRes, logsRes] = await Promise.all([
    bookingIds.length
      ? client.from('booking_pets').select('booking_id, pet_id').in('booking_id', bookingIds)
      : Promise.resolve({ data: [], error: null }),
    bookingIds.length
      ? client.from('messages').select('*').in('booking_id', bookingIds).order('created_at')
      : Promise.resolve({ data: [], error: null }),
    bookingIds.length
      ? client.from('daily_logs').select('*').in('booking_id', bookingIds)
      : Promise.resolve({ data: [], error: null }),
  ])

  throwIfError(bookingPetsRes.error)
  throwIfError(messagesRes.error)
  throwIfError(logsRes.error)

  const petsByBooking = groupPetIds(bookingPetsRes.data ?? [])
  const bookings = bookingRows.map((row) => mapBooking(row, petsByBooking.get(row.id) ?? []))
  const logs = (logsRes.data ?? []).map(mapDailyLog)
  const logsById = new Map(logs.map((log) => [log.id, log]))
  const usersById = new Map(users.map((user) => [user.id, user]))
  const messages = (messagesRes.data ?? []).map((row) =>
    mapMessage(row, usersById.get(row.sender_id), row.daily_log_id ? logsById.get(row.daily_log_id) : undefined),
  )

  return { users, pets, listings, bookings, messages, reviews, busyRanges }
}

function throwIfError(error: { message: string } | null) {
  if (error) throw new Error(error.message)
}

function groupBlockedDates(rows: Array<{ listing_id: string; blocked_date: string }>) {
  const grouped = new Map<string, string[]>()
  for (const row of rows) {
    const current = grouped.get(row.listing_id) ?? []
    current.push(row.blocked_date)
    grouped.set(row.listing_id, current)
  }
  return grouped
}

function groupPetIds(rows: Array<{ booking_id: string; pet_id: string }>) {
  const grouped = new Map<string, string[]>()
  for (const row of rows) {
    const current = grouped.get(row.booking_id) ?? []
    current.push(row.pet_id)
    grouped.set(row.booking_id, current)
  }
  return grouped
}
