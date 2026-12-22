import { CheckCircle2, Clock, Lock, Star, Unlock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Booking, DoubleBlindReview, Listing, Pet, User } from '@/types'

interface ReviewStayCardProps {
  booking: Booking
  listing?: Listing
  pet?: Pet
  tutor?: User
  host?: User
  review?: DoubleBlindReview
  isHost: boolean
  onOpenReview: (bookingId: string) => void
  onSimulateReveal: (reviewId: string) => void
}

export function ReviewStayCard({
  booking,
  listing,
  pet,
  tutor,
  host,
  review,
  isHost,
  onOpenReview,
  onSimulateReveal,
}: ReviewStayCardProps) {
  const tutorHasReviewed = !!review?.tutorReview
  const hostHasReviewed = !!review?.hostReview
  const isRevealed = review?.isRevealed
  const canCurrentUserReview = isHost ? !hostHasReviewed : !tutorHasReviewed

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 card-shadow space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-4">
          <img
            src={listing?.photos[0]}
            alt=""
            className="w-16 h-16 rounded-2xl object-cover ring-1 ring-gray-200"
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base text-gray-900">{listing?.title}</h3>
              <Badge className="bg-[#EBDDFA] text-[#35124A] text-[10px] font-bold">Concluída</Badge>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Hóspede: <strong>{pet?.name}</strong> • Período: {booking.checkIn} a {booking.checkOut}
            </p>
            <p className="text-xs text-gray-400">
              Tutor: {tutor?.name} • Anfitrião: {host?.name}
            </p>
          </div>
        </div>

        {canCurrentUserReview ? (
          <Button
            onClick={() => onOpenReview(booking.id)}
            className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] text-xs font-bold rounded-xl px-5 py-2.5 shadow-md btn-hover-effect flex items-center gap-1.5"
          >
            <Star className="w-4 h-4" />
            {isHost ? 'Avaliar Tutor & Pet' : 'Avaliar Anfitrião'}
          </Button>
        ) : (
          <Badge className="bg-gray-100 text-gray-700 font-bold text-xs py-1.5 px-3">
            ✓ Sua avaliação foi enviada
          </Badge>
        )}
      </div>

      <div className="bg-[#FAF5FC] rounded-2xl p-5 border border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          {isRevealed ? (
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#35124A] bg-[#EBDDFA] px-3 py-1 rounded-full">
              <Unlock className="w-3.5 h-3.5" />
              Avaliações Reveladas Publicamente
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              Avaliação enviada — aguardando a outra parte para revelar
            </div>
          )}

          {!isRevealed && review && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSimulateReveal(review.id)}
              className="text-[11px] font-bold border-amber-300 text-amber-800 hover:bg-amber-50 rounded-xl flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5" />
              Simular Fim dos 14 Dias (Revelar Agora)
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ReviewSide
            title={`Avaliação do Tutor (${tutor?.name.split(' ')[0]})`}
            submitted={tutorHasReviewed}
            revealed={!!isRevealed}
            emptyText="O tutor ainda não preencheu a avaliação."
            average={review?.tutorReview?.average}
            details={
              review?.tutorReview
                ? `(Cuidado: ${review.tutorReview.ratings.care}, Limpeza: ${review.tutorReview.ratings.cleanliness}, Segurança: ${review.tutorReview.ratings.safety})`
                : undefined
            }
            comment={review?.tutorReview?.comment}
          />
          <ReviewSide
            title={`Avaliação do Anfitrião (${host?.name.split(' ')[0]})`}
            submitted={hostHasReviewed}
            revealed={!!isRevealed}
            emptyText="O anfitrião ainda não preencheu a avaliação."
            average={review?.hostReview?.average}
            details={
              review?.hostReview
                ? `(Comportamento Pet: ${review.hostReview.ratings.petBehavior}, Informações Vet: ${review.hostReview.ratings.medicalAccuracy})`
                : undefined
            }
            comment={review?.hostReview?.comment}
          />
        </div>
      </div>
    </div>
  )
}

function ReviewSide({
  title,
  submitted,
  revealed,
  emptyText,
  average,
  details,
  comment,
}: {
  title: string
  submitted: boolean
  revealed: boolean
  emptyText: string
  average?: number
  details?: string
  comment?: string
}) {
  return (
    <div className="bg-white p-4 rounded-xl border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-gray-700">{title}</span>
        {submitted ? (
          <span className="text-[11px] font-bold text-[#35124A] flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Enviada
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-gray-400">Pendente</span>
        )}
      </div>

      {submitted ? (
        revealed ? (
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-[#EAB308] text-[#EAB308]" />
              <span className="font-extrabold text-sm text-gray-900">{average?.toFixed(1)}</span>
              <span className="text-gray-400">{details}</span>
            </div>
            <p className="text-gray-700 italic bg-gray-50 p-2.5 rounded-lg border border-gray-100">
              "{comment}"
            </p>
          </div>
        ) : (
          <div className="p-4 bg-gray-50 rounded-lg text-center text-xs text-gray-500 flex flex-col items-center gap-1.5">
            <Lock className="w-4 h-4 text-gray-400" />
            <span>Conteúdo protegido pelo mecanismo Double-Blind.</span>
          </div>
        )
      ) : (
        <p className="text-xs text-gray-400 py-3">{emptyText}</p>
      )}
    </div>
  )
}
