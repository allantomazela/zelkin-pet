import type { Booking, Listing } from '@/types'

export function listingHostId(listings: Listing[], listingId: string): string | undefined {
  return listings.find((listing) => listing.id === listingId)?.hostId
}

export function isHostOfBooking(
  booking: Booking,
  listings: Listing[],
  userId: string,
): boolean {
  return listingHostId(listings, booking.listingId) === userId
}

export function userCanAccessBooking(
  booking: Booking,
  listings: Listing[],
  userId: string,
): boolean {
  return booking.tutorId === userId || isHostOfBooking(booking, listings, userId)
}
