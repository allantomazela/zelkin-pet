import type { Dispatch, SetStateAction } from 'react'
import type {
  Booking,
  ChatMessage,
  DailyLogEntry,
  DoubleBlindReview,
  Listing,
  Pet,
  ReviewRatingHostToTutor,
  ReviewRatingTutorToHost,
  User,
} from '@/types'
import type { PetCounts } from '@/lib/petSpecies'
import type { BusyRange } from '@/services/remoteData'

export interface SearchFilters {
  location: string
  checkIn: string
  checkOut: string
  petCounts: PetCounts
  selectedCategory?: string
}

export interface DataContextType {
  currentUser: User
  setCurrentUser: (user: User) => void
  users: User[]
  pets: Pet[]
  listings: Listing[]
  bookings: Booking[]
  messages: ChatMessage[]
  reviews: DoubleBlindReview[]
  busyRanges: BusyRange[]
  searchFilters: SearchFilters
  setSearchFilters: Dispatch<SetStateAction<SearchFilters>>
  switchUserRole: (userId: string) => void
  authReady: boolean
  isAuthenticated: boolean
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
  addPet: (pet: Omit<Pet, 'id' | 'ownerId'>) => Promise<void>
  updatePet: (id: string, pet: Partial<Pet>) => Promise<void>
  deletePet: (id: string) => void
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => Promise<Booking>
  approveBooking: (bookingId: string) => void
  rejectBooking: (bookingId: string, reason?: string) => void
  addChatMessage: (bookingId: string, text: string) => void
  addDailyLogEntry: (
    bookingId: string,
    entry: Omit<DailyLogEntry, 'id' | 'bookingId' | 'timestamp'>,
  ) => void
  completeCheckIn: (bookingId: string, notes?: string, photo?: string) => void
  completeCheckOut: (bookingId: string, notes?: string) => void
  toggleListingStatus: (listingId: string) => void
  createListing: (
    listing: Omit<Listing, 'id' | 'hostId' | 'rating' | 'reviewsCount' | 'calendarBlockedDates'>,
  ) => void
  toggleCalendarDate: (listingId: string, dateStr: string) => void
  submitTutorReview: (bookingId: string, ratings: ReviewRatingTutorToHost, comment: string) => void
  submitHostReview: (bookingId: string, ratings: ReviewRatingHostToTutor, comment: string) => void
}
