import { BookingStatusBadge } from '@/components/reservations/BookingStatusBadge'
import { MEDIA_FALLBACK } from '@/lib/mediaFallback'
import type { Booking, Listing, Pet } from '@/types'

const RESERVATION_TABS = [
  { id: 'all', label: 'Todas' },
  { id: 'pending', label: 'Pendentes' },
  { id: 'confirmed', label: 'Confirmadas' },
  { id: 'in_progress', label: 'Em Andamento' },
  { id: 'completed', label: 'Concluídas' },
]

interface ReservationsListProps {
  bookings: Booking[]
  listings: Listing[]
  pets: Pet[]
  activeTab: string
  selectedBookingId?: string
  onTabChange: (tab: string) => void
  onSelect: (bookingId: string) => void
}

export function ReservationsList({
  bookings,
  listings,
  pets,
  activeTab,
  selectedBookingId,
  onTabChange,
  onSelect,
}: ReservationsListProps) {
  return (
    <div className="lg:col-span-5 space-y-4">
      <div className="bg-white p-1 rounded-2xl border border-gray-100 card-shadow">
        <div className="flex gap-1 overflow-x-auto p-1 scrollbar-none text-xs">
          {RESERVATION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#35124A] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[min(75dvh,calc(100dvh-var(--app-header-offset)-8rem))] space-y-3 overflow-y-auto pr-1">
        {bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-gray-100 text-gray-500 text-xs">
            Nenhuma reserva encontrada nesta aba.
          </div>
        ) : (
          bookings.map((booking) => {
            const listing = listings.find((item) => item.id === booking.listingId)
            const pet = pets.find((item) => item.id === booking.petId)
            const isSelected = selectedBookingId === booking.id

            return (
              <button
                key={booking.id}
                type="button"
                onClick={() => onSelect(booking.id)}
                className={`w-full text-left bg-white rounded-2xl p-4 border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#FF6F59] ring-2 ring-[#FF6F59]/20 shadow-md'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={pet?.photo || MEDIA_FALLBACK}
                      alt={pet?.name}
                      className="w-12 h-12 rounded-xl object-cover ring-1 ring-gray-200"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-gray-900">{pet?.name}</h4>
                      <p className="text-[11px] text-gray-500 line-clamp-1">{listing?.title}</p>
                    </div>
                  </div>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <div className="flex items-center justify-between text-xs text-gray-600 pt-2 border-t border-gray-100 mt-2">
                  <span>
                    📅 {booking.checkIn} a {booking.checkOut}
                  </span>
                  <span className="font-bold text-gray-900">R$ {booking.totalAmount.toFixed(2)}</span>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
