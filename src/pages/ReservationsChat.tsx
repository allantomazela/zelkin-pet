import { useState } from 'react'
import type { FormEvent } from 'react'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { userCanAccessBooking, isHostOfBooking } from '@/lib/bookingAccess'
import { uploadPublicMedia } from '@/services/storage'
import { CheckInDialog, CheckOutDialog } from '@/components/reservations/StayInspectionDialogs'
import { DailyLogDialog, type PetMood } from '@/components/reservations/DailyLogDialog'
import { ReservationChatPanel } from '@/components/reservations/ReservationChatPanel'
import { ReservationsList } from '@/components/reservations/ReservationsList'
import { NearbyVeterinarians } from '@/components/veterinarian/NearbyVeterinarians'

export default function ReservationsChat() {
  const {
    currentUser,
    bookings,
    listings,
    pets,
    users,
    messages,
    addChatMessage,
    addDailyLogEntry,
    completeCheckIn,
    completeCheckOut,
  } = useData()

  const userBookings = bookings.filter((booking) =>
    userCanAccessBooking(booking, listings, currentUser.id),
  )

  const [activeTab, setActiveTab] = useState('all')
  const [selectedBookingId, setSelectedBookingId] = useState(userBookings[0]?.id || '')
  const [inputText, setInputText] = useState('')
  const [dailyLogModalOpen, setDailyLogModalOpen] = useState(false)
  const [checkInModalOpen, setCheckInModalOpen] = useState(false)
  const [checkOutModalOpen, setCheckOutModalOpen] = useState(false)
  const [logNotes, setLogNotes] = useState('')
  const [logMood, setLogMood] = useState<PetMood>('feliz')
  const [logFeeding, setLogFeeding] = useState('')
  const [logMedication, setLogMedication] = useState('')
  const [logWalks] = useState('')
  const [logPhotoFile, setLogPhotoFile] = useState<File | null>(null)
  const { toast } = useToast()
  const [ciCoatHealthy, setCiCoatHealthy] = useState(true)
  const [ciGatesInspected, setCiGatesInspected] = useState(true)
  const [ciNetsChecked, setCiNetsChecked] = useState(true)
  const [ciNoToxicPlants, setCiNoToxicPlants] = useState(true)
  const [ciNotes, setCiNotes] = useState('')
  const [coTutorConfirmed, setCoTutorConfirmed] = useState(true)
  const [coHostConfirmed, setCoHostConfirmed] = useState(true)
  const [coNotes] = useState('')

  const selectedBooking = bookings.find((booking) => booking.id === selectedBookingId) || userBookings[0]
  const currentListing = listings.find((listing) => listing.id === selectedBooking?.listingId)
  const currentPet = pets.find((pet) => pet.id === selectedBooking?.petId)
  const currentTutor = users.find((user) => user.id === selectedBooking?.tutorId)
  const currentHost = users.find((user) => user.id === currentListing?.hostId)
  const filteredBookings = userBookings.filter((booking) =>
    activeTab === 'all' ? true : booking.status === activeTab,
  )
  const currentChatMessages = messages.filter((message) => message.bookingId === selectedBooking?.id)

  const handleSendMessage = (event: FormEvent) => {
    event.preventDefault()
    if (!inputText.trim() || !selectedBooking) return
    addChatMessage(selectedBooking.id, inputText.trim())
    setInputText('')
  }

  const handlePublishDailyLog = async (event: FormEvent) => {
    event.preventDefault()
    if (!selectedBooking) return
    if (!logNotes.trim()) {
      toast({
        title: 'Descreva o dia do pet',
        description: 'O diário precisa de uma observação real da estadia.',
        variant: 'destructive',
      })
      return
    }
    try {
      const photo = logPhotoFile
        ? await uploadPublicMedia('stay-photos', currentUser.id, logPhotoFile)
        : '/brand/logo/simbolo-colorido.svg'
      addDailyLogEntry(selectedBooking.id, {
        date: new Date().toLocaleDateString('pt-BR'),
        photo,
        notes: logNotes.trim(),
        mood: logMood,
        feeding: logFeeding,
        medication: logMedication.trim() || undefined,
        walks: logWalks,
      })
      setDailyLogModalOpen(false)
      setLogNotes('')
      setLogPhotoFile(null)
    } catch (error) {
      toast({
        title: 'Não foi possível enviar a foto',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#35124A] tracking-tight">
          Central de Reservas & Diário de Bordo
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Acompanhe suas estadias ativas, receba fotos diárias e converse diretamente pelo chat
          seguro.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <ReservationsList
          bookings={filteredBookings}
          listings={listings}
          pets={pets}
          activeTab={activeTab}
          selectedBookingId={selectedBooking?.id}
          onTabChange={setActiveTab}
          onSelect={setSelectedBookingId}
        />

        <div className="lg:col-span-7">
          {selectedBooking ? (
            <ReservationChatPanel
              booking={selectedBooking}
              currentUser={currentUser}
              tutor={currentTutor}
              host={currentHost}
              pet={currentPet}
              isHost={isHostOfBooking(selectedBooking, listings, currentUser.id)}
              messages={currentChatMessages}
              inputText={inputText}
              onInputChange={setInputText}
              onSend={handleSendMessage}
              onOpenDailyLog={() => setDailyLogModalOpen(true)}
              onOpenCheckIn={() => setCheckInModalOpen(true)}
              onOpenCheckOut={() => setCheckOutModalOpen(true)}
            />
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 text-gray-500">
              {userBookings.length === 0
                ? 'Você ainda não tem reservas. Quando uma estadia for solicitada, o chat aparece aqui.'
                : 'Selecione uma reserva ao lado para ver o chat e o diário de bordo.'}
            </div>
          )}
        </div>
      </div>

      <NearbyVeterinarians />

      <DailyLogDialog
        open={dailyLogModalOpen}
        photoName={logPhotoFile?.name ?? ''}
        mood={logMood}
        notes={logNotes}
        feeding={logFeeding}
        medication={logMedication}
        onOpenChange={setDailyLogModalOpen}
        onPhotoFileChange={setLogPhotoFile}
        onMoodChange={setLogMood}
        onNotesChange={setLogNotes}
        onFeedingChange={setLogFeeding}
        onMedicationChange={setLogMedication}
        onSubmit={handlePublishDailyLog}
      />
      <CheckInDialog
        open={checkInModalOpen}
        coatHealthy={ciCoatHealthy}
        gatesInspected={ciGatesInspected}
        netsChecked={ciNetsChecked}
        noToxicPlants={ciNoToxicPlants}
        notes={ciNotes}
        onOpenChange={setCheckInModalOpen}
        onCoatHealthyChange={setCiCoatHealthy}
        onGatesInspectedChange={setCiGatesInspected}
        onNetsCheckedChange={setCiNetsChecked}
        onNoToxicPlantsChange={setCiNoToxicPlants}
        onNotesChange={setCiNotes}
        onConfirm={() => {
          if (!selectedBooking) return
          completeCheckIn(selectedBooking.id, ciNotes)
          setCheckInModalOpen(false)
        }}
      />
      {selectedBooking && (
        <CheckOutDialog
          open={checkOutModalOpen}
          securityDeposit={selectedBooking.securityDeposit}
          tutorConfirmed={coTutorConfirmed}
          hostConfirmed={coHostConfirmed}
          onOpenChange={setCheckOutModalOpen}
          onTutorConfirmedChange={setCoTutorConfirmed}
          onHostConfirmedChange={setCoHostConfirmed}
          onConfirm={() => {
            completeCheckOut(selectedBooking.id, coNotes)
            setCheckOutModalOpen(false)
          }}
        />
      )}
    </div>
  )
}
