import { eachDateInRange, isoFromToday } from '@/lib/dates'
import type { Booking, Listing } from '@/types'

const ACTIVE_BOOKING_STATUSES = new Set<Booking['status']>(['confirmed', 'in_progress'])
const OCCUPYING_BOOKING_STATUSES = new Set<Booking['status']>(['pending', 'confirmed', 'in_progress'])
const COUNTED_RESERVATION_STATUSES = new Set<Booking['status']>([
  'confirmed',
  'in_progress',
  'completed',
])
const OCCUPANCY_WINDOW_DAYS = 30

export interface HostStats {
  activeBookings: number
  bookingsThisWeek: number
  monthReservationTotal: number
  averageRating: number | null
  reviewsCount: number
  occupancyPercent: number
  activeListingsCount: number
}

export function filterHostListings(listings: Listing[], hostId: string): Listing[] {
  return listings.filter((listing) => listing.hostId === hostId)
}

export function filterHostBookings(bookings: Booking[], listingIds: Set<string>): Booking[] {
  return bookings.filter((booking) => listingIds.has(booking.listingId))
}

export function calculateHostStats(listings: Listing[], bookings: Booking[]): HostStats {
  const listingIds = new Set(listings.map((listing) => listing.id))
  const hostBookings = filterHostBookings(bookings, listingIds)
  const weekStart = isoFromToday(-6)
  const now = new Date()
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const reviewTotals = sumListingReviews(listings)
  const activeListings = listings.filter((listing) => listing.status === 'active')

  return {
    activeBookings: hostBookings.filter((booking) => ACTIVE_BOOKING_STATUSES.has(booking.status))
      .length,
    bookingsThisWeek: hostBookings.filter(
      (booking) => booking.createdAt >= weekStart && booking.status !== 'cancelled',
    ).length,
    monthReservationTotal: hostBookings
      .filter(
        (booking) =>
          COUNTED_RESERVATION_STATUSES.has(booking.status) && booking.checkIn.startsWith(monthPrefix),
      )
      .reduce((total, booking) => total + hostReservationAmount(booking), 0),
    averageRating: reviewTotals.count > 0 ? reviewTotals.weighted / reviewTotals.count : null,
    reviewsCount: reviewTotals.count,
    occupancyPercent: occupancyPercent(activeListings, hostBookings),
    activeListingsCount: activeListings.length,
  }
}

function hostReservationAmount(booking: Booking): number {
  return Number(
    (booking.baseTotal + booking.petExtraFee + booking.cleaningFee - booking.serviceFee).toFixed(2),
  )
}

function sumListingReviews(listings: Listing[]): { weighted: number; count: number } {
  return listings.reduce(
    (totals, listing) => {
      if (listing.reviewsCount <= 0) return totals
      return {
        weighted: totals.weighted + listing.rating * listing.reviewsCount,
        count: totals.count + listing.reviewsCount,
      }
    },
    { weighted: 0, count: 0 },
  )
}

function occupancyPercent(listings: Listing[], bookings: Booking[]): number {
  const totalNights = listings.length * OCCUPANCY_WINDOW_DAYS
  if (totalNights === 0) return 0

  const windowDates = Array.from({ length: OCCUPANCY_WINDOW_DAYS }, (_, index) =>
    isoFromToday(index),
  )
  const occupiedNights = listings.reduce(
    (total, listing) => total + occupiedNightsForListing(listing, bookings, windowDates),
    0,
  )

  return Math.round((occupiedNights / totalNights) * 100)
}

function occupiedNightsForListing(
  listing: Listing,
  bookings: Booking[],
  windowDates: string[],
): number {
  const occupied = new Set(listing.calendarBlockedDates)

  for (const booking of bookings) {
    if (booking.listingId !== listing.id || !OCCUPYING_BOOKING_STATUSES.has(booking.status)) {
      continue
    }

    for (const date of eachDateInRange(booking.checkIn, booking.checkOut)) {
      occupied.add(date)
    }
  }

  return windowDates.filter((date) => occupied.has(date)).length
}
