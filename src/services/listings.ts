import { Booking, Listing } from '@/types'
import { eachDateInRange } from '@/lib/dates'
import { findStateByLocationQuery } from '@/lib/brazilLocations'
import { listingAcceptsSpecies, selectedPetSpecies, totalPetCount, type PetCounts } from '@/lib/petSpecies'
import { normalizeSearchText } from '@/lib/searchText'

interface ListingSearchInput {
  listings: Listing[]
  bookings: Booking[]
  busyRanges?: Array<{ listingId: string; checkIn: string; checkOut: string }>
  location: string
  checkIn: string
  checkOut: string
  petCounts: PetCounts
  selectedCategory?: string
  spaceType?: string
}

function matchesListingLocation(listing: Listing, location: string): boolean {
  const query = normalizeSearchText(location)
  if (!query) return true

  const city = normalizeSearchText(listing.address.city)
  const neighborhood = normalizeSearchText(listing.address.neighborhood)
  const state = normalizeSearchText(listing.address.state)
  const cityState = `${city}, ${state}`
  const haystack = `${city} ${neighborhood} ${state}`
  const matchedState = findStateByLocationQuery(location)

  if (matchedState && listing.address.state.trim().toUpperCase() === matchedState.uf) {
    return true
  }

  if (
    haystack.includes(query) ||
    cityState.includes(query) ||
    query.includes(city) ||
    query.includes(cityState)
  ) {
    return true
  }

  const queryCity = query.split(',')[0]?.trim() ?? ''
  return Boolean(queryCity) && (city.includes(queryCity) || neighborhood.includes(queryCity))
}

export function isListingAvailable(
  listing: Listing,
  bookings: Booking[],
  checkIn: string,
  checkOut: string,
): boolean {
  if (!checkIn || !checkOut) return true

  const requestedDates = eachDateInRange(checkIn, checkOut)
  const blocked = new Set(listing.calendarBlockedDates)
  if (requestedDates.some((date) => blocked.has(date))) return false

  return !bookings.some((booking) => {
    if (booking.listingId !== listing.id) return false
    if (!['pending', 'confirmed', 'in_progress'].includes(booking.status)) return false
    const bookedDates = eachDateInRange(booking.checkIn, booking.checkOut)
    return requestedDates.some((date) => bookedDates.includes(date))
  })
}

export function searchListings({
  listings,
  bookings,
  busyRanges = [],
  location,
  checkIn,
  checkOut,
  petCounts,
  selectedCategory,
  spaceType,
}: ListingSearchInput): Listing[] {
  const petsCount = totalPetCount(petCounts)
  const requestedSpecies = selectedPetSpecies(petCounts)
  const occupiedBookings = [
    ...bookings,
    ...busyRanges.map((range, index) => ({
      id: `busy-${index}`,
      listingId: range.listingId,
      tutorId: '',
      petId: '',
      checkIn: range.checkIn,
      checkOut: range.checkOut,
      nights: 1,
      petsCount: 1,
      pricePerNight: 0,
      baseTotal: 0,
      petExtraFee: 0,
      cleaningFee: 0,
      serviceFee: 0,
      securityDeposit: 0,
      totalAmount: 0,
      status: 'confirmed' as const,
      cancellationPolicy: 'Flexível' as const,
      createdAt: '',
    })),
  ]

  return listings.filter((listing) => {
    if (listing.status === 'paused') return false
    if (selectedCategory && !listing.features.includes(selectedCategory)) return false
    if (spaceType && spaceType !== 'all' && listing.spaceType !== spaceType) return false

    if (location && !matchesListingLocation(listing, location)) return false

    if (petsCount > listing.rules.maxPets) return false
    if (requestedSpecies.some((species) => !listingAcceptsSpecies(listing.rules.acceptedSpecies, species))) {
      return false
    }
    return isListingAvailable(listing, occupiedBookings, checkIn, checkOut)
  })
}

export function findListingById(listings: Listing[], id?: string): Listing | undefined {
  if (!id) return undefined
  return listings.find((listing) => listing.id === id)
}
