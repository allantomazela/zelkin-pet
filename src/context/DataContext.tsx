import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Booking, ChatMessage, DoubleBlindReview, Listing, Pet, User } from '@/types'
import { GUEST_USER } from '@/lib/guestUser'
import { createDefaultPetCounts } from '@/lib/petSpecies'
import { buildSessionFallbackUser } from '@/lib/sessionUser'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { useToast } from '@/hooks/use-toast'
import { loadAppData, type BusyRange } from '@/services/remoteData'
import {
  completeStayCheckIn,
  completeStayCheckOut,
  enableHostProfile,
  insertBooking,
  insertDailyLog,
  insertListing,
  insertMessage,
  insertPet,
  patchPet,
  removePet,
  setBookingStatus,
  setListingStatus,
  toggleBlockedDate,
  upsertHostReview,
  upsertTutorReview,
} from '@/services/remoteMutations'
import type { DataContextType, SearchFilters } from '@/context/dataContext.types'

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast()
  const [sessionUserId, setSessionUserId] = useState<string | null>(null)
  const [sessionFallbackUser, setSessionFallbackUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [users, setUsers] = useState<User[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [listings, setListings] = useState<Listing[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [reviews, setReviews] = useState<DoubleBlindReview[]>([])
  const [busyRanges, setBusyRanges] = useState<BusyRange[]>([])
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    location: '',
    checkIn: '',
    checkOut: '',
    petCounts: createDefaultPetCounts(),
    selectedCategory: '',
  })

  const currentUser =
    users.find((user) => user.id === sessionUserId) ?? sessionFallbackUser ?? GUEST_USER

  const refresh = useCallback(async (userId?: string | null) => {
    if (!isSupabaseConfigured) return
    const snapshot = await loadAppData(userId ?? undefined)
    setUsers(snapshot.users)
    setPets(snapshot.pets)
    setListings(snapshot.listings)
    setBookings(snapshot.bookings)
    setMessages(snapshot.messages)
    setReviews(snapshot.reviews)
    setBusyRanges(snapshot.busyRanges)
  }, [])

  useEffect(() => {
    if (!supabase) return
    let cancelled = false

    const applySession = async (session: Session | null, markReady: boolean) => {
      const userId = session?.user.id ?? null
      setSessionUserId(userId)
      setSessionFallbackUser(session ? buildSessionFallbackUser(session) : null)
      try {
        await refresh(userId)
      } catch (error) {
        toast({
          title: 'Não foi possível carregar os dados',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          variant: 'destructive',
        })
      } finally {
        if (!cancelled && markReady) setAuthReady(true)
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      void applySession(data.session, true)
    })

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED') {
        setSessionUserId(session?.user.id ?? null)
        setSessionFallbackUser(session ? buildSessionFallbackUser(session) : null)
        return
      }
      void applySession(session, true)
    })

    return () => {
      cancelled = true
      data.subscription.unsubscribe()
    }
  }, [refresh, toast])

  useEffect(() => {
    if (!supabase || !sessionUserId) return
    const channel = supabase
      .channel('zelkin-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
        refresh(sessionUserId).catch(() => undefined)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        refresh(sessionUserId).catch(() => undefined)
      })
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [refresh, sessionUserId])

  const run = async (action: () => Promise<void>, success?: { title: string; description?: string }) => {
    try {
      await action()
      await refresh(sessionUserId)
      if (success) toast(success)
    } catch (error) {
      toast({
        title: 'Não foi possível salvar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  const value = useMemo<DataContextType>(
    () => ({
      currentUser,
      authReady,
      isAuthenticated: Boolean(sessionUserId),
      setCurrentUser: () => undefined,
      users,
      pets,
      listings,
      bookings,
      messages,
      reviews,
      busyRanges,
      searchFilters,
      setSearchFilters,
      switchUserRole: () => undefined,
      signOut: async () => {
        await supabase?.auth.signOut()
      },
      becomeHost: () =>
        run(() => enableHostProfile(currentUser.id), {
          title: 'Perfil de anfitrião ativado',
          description: 'Agora você já pode publicar um anúncio.',
        }),
      addPet: (pet) =>
        run(() => insertPet(currentUser.id, pet), {
          title: 'Pet cadastrado com sucesso!',
          description: `${pet.name} já pode ser selecionado nas suas reservas.`,
        }),
      updatePet: (id, pet) => run(() => patchPet(id, pet), { title: 'Perfil atualizado!' }),
      deletePet: (id) => run(() => removePet(id), { title: 'Pet removido' }),
      createBooking: async (bookingData) => {
        const id = await insertBooking(bookingData)
        await refresh(sessionUserId)
        return { ...bookingData, id, createdAt: new Date().toISOString().slice(0, 10) }
      },
      approveBooking: (bookingId) =>
        run(() => setBookingStatus(bookingId, 'confirmed'), {
          title: 'Reserva aprovada!',
          description: 'A estadia está confirmada.',
        }),
      rejectBooking: (bookingId, reason) =>
        run(() => setBookingStatus(bookingId, 'cancelled', reason || 'Não disponível nas datas'), {
          title: 'Solicitação recusada',
        }),
      addChatMessage: (bookingId, text) => run(() => insertMessage(bookingId, currentUser.id, text)),
      addDailyLogEntry: (bookingId, entry) =>
        run(() => insertDailyLog(currentUser.id, bookingId, entry), {
          title: 'Diário de Bordo publicado!',
        }),
      completeCheckIn: (bookingId, notes, photo) =>
        run(() => completeStayCheckIn(bookingId, notes, photo), { title: 'Check-in confirmado!' }),
      completeCheckOut: (bookingId, notes) =>
        run(() => completeStayCheckOut(bookingId, notes), { title: 'Check-out finalizado!' }),
      toggleListingStatus: (listingId) => {
        const listing = listings.find((item) => item.id === listingId)
        if (!listing) return
        return run(() => setListingStatus(listingId, listing.status === 'active' ? 'paused' : 'active'), {
          title: 'Status do anúncio atualizado!',
        })
      },
      createListing: (listing) =>
        run(() => insertListing(currentUser.id, listing), { title: 'Acomodação cadastrada!' }),
      toggleCalendarDate: (listingId, dateStr) => {
        const listing = listings.find((item) => item.id === listingId)
        if (!listing) return
        const blocked = listing.calendarBlockedDates.includes(dateStr)
        return run(() => toggleBlockedDate(listingId, dateStr, blocked))
      },
      submitTutorReview: (bookingId, ratings, comment) => {
        const booking = bookings.find((item) => item.id === bookingId)
        const listing = listings.find((item) => item.id === booking?.listingId)
        if (!booking || !listing) return
        return run(() => upsertTutorReview(booking, listing.hostId, ratings, comment), {
          title: 'Avaliação enviada!',
        })
      },
      submitHostReview: (bookingId, ratings, comment) => {
        const booking = bookings.find((item) => item.id === bookingId)
        if (!booking) return
        return run(() => upsertHostReview(booking, currentUser.id, ratings, comment), {
          title: 'Avaliação enviada!',
        })
      },
    }),
    [
      authReady,
      bookings,
      busyRanges,
      currentUser,
      listings,
      messages,
      pets,
      reviews,
      searchFilters,
      sessionUserId,
      users,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData deve ser usado dentro de um DataProvider')
  }
  return context
}
