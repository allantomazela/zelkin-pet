import type { Dispatch, SetStateAction } from 'react'
import type { Listing, User } from '@/types'

type ToastFn = (input: { title: string; description?: string; variant?: 'destructive' }) => void

export function createListingActions(
  setListings: Dispatch<SetStateAction<Listing[]>>,
  currentUser: User,
  toast: ToastFn,
) {
  return {
    toggleListingStatus: (listingId: string) => {
      setListings((prev) =>
        prev.map((listing) =>
          listing.id === listingId
            ? { ...listing, status: listing.status === 'active' ? 'paused' : 'active' }
            : listing,
        ),
      )
      toast({ title: 'Status do anúncio atualizado!' })
    },
    createListing: (
      listingData: Omit<
        Listing,
        'id' | 'hostId' | 'rating' | 'reviewsCount' | 'calendarBlockedDates'
      >,
    ) => {
      const newListing: Listing = {
        ...listingData,
        id: `list-${Date.now()}`,
        hostId: currentUser.id,
        rating: 5.0,
        reviewsCount: 0,
        calendarBlockedDates: [],
      }
      setListings((prev) => [newListing, ...prev])
      toast({
        title: 'Acomodação cadastrada!',
        description: 'Seu anúncio já está disponível para reservas.',
      })
    },
    toggleCalendarDate: (listingId: string, dateStr: string) => {
      setListings((prev) =>
        prev.map((listing) => {
          if (listing.id !== listingId) return listing
          const isBlocked = listing.calendarBlockedDates.includes(dateStr)
          const updated = isBlocked
            ? listing.calendarBlockedDates.filter((date) => date !== dateStr)
            : [...listing.calendarBlockedDates, dateStr]
          return { ...listing, calendarBlockedDates: updated }
        }),
      )
    },
  }
}
