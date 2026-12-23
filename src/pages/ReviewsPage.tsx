import { useState } from 'react'
import type { FormEvent } from 'react'
import { Lock, ShieldCheck } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useData } from '@/context/DataContext'
import { isHostOfBooking, userCanAccessBooking } from '@/lib/bookingAccess'
import { ReviewFormDialog } from '@/components/reviews/ReviewFormDialog'
import { ReviewStayCard } from '@/components/reviews/ReviewStayCard'

export default function ReviewsPage() {
  const {
    currentUser,
    bookings,
    listings,
    pets,
    users,
    reviews,
    submitTutorReview,
    submitHostReview,
  } = useData()
  const { toast } = useToast()

  const completedBookings = bookings.filter(
    (booking) =>
      booking.status === 'completed' && userCanAccessBooking(booking, listings, currentUser.id),
  )
  const [activeReviewBookingId, setActiveReviewBookingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [tutorCare, setTutorCare] = useState(5)
  const [tutorCleanliness, setTutorCleanliness] = useState(5)
  const [tutorCommunication, setTutorCommunication] = useState(5)
  const [tutorSafety, setTutorSafety] = useState(5)
  const [tutorComment, setTutorComment] = useState('')
  const [hostBehavior, setHostBehavior] = useState(5)
  const [hostMedical, setHostMedical] = useState(5)
  const [hostPunctuality, setHostPunctuality] = useState(5)
  const [hostComment, setHostComment] = useState('')

  const activeBooking = completedBookings.find((booking) => booking.id === activeReviewBookingId)
  const reviewingAsHost = activeBooking
    ? isHostOfBooking(activeBooking, listings, currentUser.id)
    : false

  const handleOpenReviewModal = (bookingId: string) => {
    setActiveReviewBookingId(bookingId)
    setTutorComment('')
    setHostComment('')
    setModalOpen(true)
  }

  const handleSubmitReview = (event: FormEvent) => {
    event.preventDefault()
    if (!activeReviewBookingId) return

    const comment = reviewingAsHost ? hostComment.trim() : tutorComment.trim()
    if (!comment) {
      toast({
        title: 'Escreva um comentário',
        description: 'A avaliação precisa de um texto seu, sem comentário pronto.',
        variant: 'destructive',
      })
      return
    }

    if (reviewingAsHost) {
      submitHostReview(
        activeReviewBookingId,
        {
          petBehavior: hostBehavior,
          medicalAccuracy: hostMedical,
          punctuality: hostPunctuality,
        },
        comment,
      )
    } else {
      submitTutorReview(
        activeReviewBookingId,
        {
          care: tutorCare,
          cleanliness: tutorCleanliness,
          communication: tutorCommunication,
          safety: tutorSafety,
        },
        comment,
      )
    }

    setModalOpen(false)
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 bg-[#EBDDFA] text-[#35124A] px-3.5 py-1 rounded-full text-xs font-bold mb-2">
          <ShieldCheck className="w-4 h-4" />
          Sistema de Avaliações Double-Blind
        </div>
        <h1 className="text-3xl font-extrabold text-[#35124A] tracking-tight">
          Avaliações Mútuas & Imparciais
        </h1>
        <p className="text-sm text-gray-500 mt-1 max-w-2xl">
          Para garantir total honestidade e transparência, os comentários permanecem{' '}
          <strong>ocultos (Double-Blind)</strong> até que ambas as partes concluam o envio.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EBDDFA] text-[#35124A] flex items-center justify-center flex-shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-xs sm:text-sm text-gray-600">
            <h4 className="font-bold text-gray-900 mb-0.5">Como funciona o mecanismo Double-Blind?</h4>
            <p>
              O tutor avalia o anfitrião e suas instalações. O anfitrião avalia o comportamento do
              pet e a pontualidade do tutor. Ninguém lê a nota do outro antes de enviar a sua.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-extrabold text-gray-900">
          Estadias Concluídas Elegíveis para Avaliação
        </h2>

        {completedBookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 text-gray-500">
            Nenhuma estadia concluída no momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {completedBookings.map((booking) => {
              const listing = listings.find((item) => item.id === booking.listingId)
              return (
                <ReviewStayCard
                  key={booking.id}
                  booking={booking}
                  listing={listing}
                  pet={pets.find((item) => item.id === booking.petId)}
                  tutor={users.find((item) => item.id === booking.tutorId)}
                  host={users.find((item) => item.id === listing?.hostId)}
                  review={reviews.find((item) => item.bookingId === booking.id)}
                  isHost={isHostOfBooking(booking, listings, currentUser.id)}
                  onOpenReview={handleOpenReviewModal}
                />
              )
            })}
          </div>
        )}
      </div>

      <ReviewFormDialog
        open={modalOpen}
        isHost={reviewingAsHost}
        hostBehavior={hostBehavior}
        hostMedical={hostMedical}
        hostPunctuality={hostPunctuality}
        hostComment={hostComment}
        tutorCare={tutorCare}
        tutorCleanliness={tutorCleanliness}
        tutorCommunication={tutorCommunication}
        tutorSafety={tutorSafety}
        tutorComment={tutorComment}
        onOpenChange={setModalOpen}
        onHostBehaviorChange={setHostBehavior}
        onHostMedicalChange={setHostMedical}
        onHostPunctualityChange={setHostPunctuality}
        onHostCommentChange={setHostComment}
        onTutorCareChange={setTutorCare}
        onTutorCleanlinessChange={setTutorCleanliness}
        onTutorCommunicationChange={setTutorCommunication}
        onTutorSafetyChange={setTutorSafety}
        onTutorCommentChange={setTutorComment}
        onSubmit={handleSubmitReview}
      />
    </div>
  )
}
