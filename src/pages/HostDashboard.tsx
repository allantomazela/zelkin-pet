import { useState } from 'react'
import { Award, Plus } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { HostAvailabilityCalendar } from '@/components/host/HostAvailabilityCalendar'
import { HostListingsGrid } from '@/components/host/HostListingsGrid'
import { HostNewListingModal } from '@/components/host/HostNewListingModal'
import { HostPendingBookings } from '@/components/host/HostPendingBookings'
import { HostPetProfileModal } from '@/components/host/HostPetProfileModal'
import { HostRejectBookingModal } from '@/components/host/HostRejectBookingModal'
import { HostStatsOverview } from '@/components/host/HostStatsOverview'
import type { Pet } from '@/types'

export default function HostDashboard() {
  const {
    currentUser,
    listings,
    bookings,
    pets,
    approveBooking,
    rejectBooking,
    toggleListingStatus,
    createListing,
    becomeHost,
  } = useData()

  const hostListings = listings.filter((listing) => listing.hostId === currentUser.id)
  const currentListing = hostListings[0]
  const hostListingIds = new Set(hostListings.map((listing) => listing.id))
  const pendingBookings = bookings.filter(
    (booking) => booking.status === 'pending' && hostListingIds.has(booking.listingId),
  )

  const [selectedPetForModal, setSelectedPetForModal] = useState<Pet | null>(null)
  const [petModalOpen, setPetModalOpen] = useState(false)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [bookingToReject, setBookingToReject] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [newListingModalOpen, setNewListingModalOpen] = useState(false)

  const openPetModal = (petId: string) => {
    const targetPet = pets.find((pet) => pet.id === petId)
    if (targetPet) {
      setSelectedPetForModal(targetPet)
      setPetModalOpen(true)
    }
  }

  const confirmRejection = () => {
    if (!bookingToReject) return
    rejectBooking(bookingToReject, rejectionReason)
    setRejectModalOpen(false)
    setRejectionReason('')
    setBookingToReject(null)
  }

  if (!currentUser.canHost) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-3xl text-[#35124A]">Seja um anfitrião</h1>
        <p className="text-[#66547A]">
          Ative o perfil de anfitrião para publicar seu espaço e receber reservas.
        </p>
        <Button onClick={becomeHost} className="bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42]">
          Quero anunciar meu espaço
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {currentUser.isSuperHost ? (
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-[#FEF3C7] text-[#B45309] font-bold text-xs flex items-center gap-1 border border-[#FDE68A]">
                <Award className="w-3.5 h-3.5 fill-[#B45309]" />
                Super Host Zelkin Pet
              </Badge>
            </div>
          ) : null}
          <h1 className="text-3xl font-extrabold text-[#35124A] tracking-tight">
            Painel do Anfitrião
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Gerencie reservas, calendário de ocupação, solicitações de hóspedes e anúncios.
          </p>
        </div>

        <Button
          onClick={() => setNewListingModalOpen(true)}
          className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-2xl px-5 py-6 shadow-md shadow-[#FF6F59]/20 btn-hover-effect flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Novo Anúncio
        </Button>
      </div>

      <HostStatsOverview />
      <HostPendingBookings
        pendingBookings={pendingBookings}
        onOpenPet={openPetModal}
        onApprove={approveBooking}
        onReject={(bookingId) => {
          setBookingToReject(bookingId)
          setRejectModalOpen(true)
        }}
      />
      {currentListing && <HostAvailabilityCalendar listing={currentListing} />}
      <HostListingsGrid listings={hostListings} onToggleStatus={toggleListingStatus} />

      <HostPetProfileModal
        pet={selectedPetForModal}
        open={petModalOpen}
        onOpenChange={setPetModalOpen}
      />
      <HostRejectBookingModal
        open={rejectModalOpen}
        reason={rejectionReason}
        onReasonChange={setRejectionReason}
        onOpenChange={setRejectModalOpen}
        onConfirm={confirmRejection}
      />
      <HostNewListingModal
        open={newListingModalOpen}
        onOpenChange={setNewListingModalOpen}
        hostId={currentUser.id}
        onCreate={createListing}
      />
    </div>
  )
}
