import type { Dispatch, SetStateAction } from 'react'
import type {
  Booking,
  DoubleBlindReview,
  ReviewRatingHostToTutor,
  ReviewRatingTutorToHost,
  User,
} from '@/types'

type ToastFn = (input: { title: string; description?: string; variant?: 'destructive' }) => void

export function createReviewActions(
  reviewsSetter: Dispatch<SetStateAction<DoubleBlindReview[]>>,
  bookings: Booking[],
  currentUser: User,
  toast: ToastFn,
) {
  const today = () => new Date().toLocaleDateString('pt-BR')

  return {
    submitTutorReview: (
      bookingId: string,
      ratings: ReviewRatingTutorToHost,
      comment: string,
    ) => {
      const average = (ratings.care + ratings.cleanliness + ratings.communication + ratings.safety) / 4
      const submittedAt = today()
      reviewsSetter((prev) => {
        const existing = prev.find((review) => review.bookingId === bookingId)
        if (existing) {
          const willBeRevealed = !!existing.hostReview
          toast({
            title: willBeRevealed ? '🎉 Comentários revelados!' : 'Avaliação enviada!',
            description: willBeRevealed
              ? 'Ambas as partes enviaram as avaliações. As notas e relatos agora são públicos!'
              : 'Aguardando o anfitrião avaliar para revelar os comentários mutuamente (Double-blind).',
          })
          return prev.map((review) =>
            review.bookingId === bookingId
              ? {
                  ...review,
                  tutorReview: {
                    ratings,
                    average: Number(average.toFixed(1)),
                    comment,
                    submittedAt,
                  },
                  isRevealed: willBeRevealed,
                  revealedAt: willBeRevealed ? submittedAt : undefined,
                }
              : review,
          )
        }

        const targetBooking = bookings.find((booking) => booking.id === bookingId)
        toast({
          title: 'Avaliação enviada!',
          description:
            'Aguardando o anfitrião avaliar para revelar os comentários mutuamente (Double-blind).',
        })
        return [
          ...prev,
          {
            id: `rev-${Date.now()}`,
            bookingId,
            listingId: targetBooking?.listingId || 'list-1',
            tutorId: currentUser.id,
            hostId: 'user-host-1',
            tutorReview: {
              ratings,
              average: Number(average.toFixed(1)),
              comment,
              submittedAt,
            },
            isRevealed: false,
          },
        ]
      })
    },
    submitHostReview: (
      bookingId: string,
      ratings: ReviewRatingHostToTutor,
      comment: string,
    ) => {
      const average = (ratings.petBehavior + ratings.medicalAccuracy + ratings.punctuality) / 3
      const submittedAt = today()
      reviewsSetter((prev) => {
        const existing = prev.find((review) => review.bookingId === bookingId)
        if (existing) {
          const willBeRevealed = !!existing.tutorReview
          toast({
            title: willBeRevealed ? '🎉 Comentários revelados!' : 'Avaliação enviada!',
            description: willBeRevealed
              ? 'Ambas as partes enviaram as avaliações. As notas e relatos agora são públicos!'
              : 'Aguardando o tutor avaliar para revelar os comentários mutuamente (Double-blind).',
          })
          return prev.map((review) =>
            review.bookingId === bookingId
              ? {
                  ...review,
                  hostReview: {
                    ratings,
                    average: Number(average.toFixed(1)),
                    comment,
                    submittedAt,
                  },
                  isRevealed: willBeRevealed,
                  revealedAt: willBeRevealed ? submittedAt : undefined,
                }
              : review,
          )
        }

        const targetBooking = bookings.find((booking) => booking.id === bookingId)
        toast({
          title: 'Avaliação enviada!',
          description:
            'Aguardando o tutor avaliar para revelar os comentários mutuamente (Double-blind).',
        })
        return [
          ...prev,
          {
            id: `rev-${Date.now()}`,
            bookingId,
            listingId: targetBooking?.listingId || 'list-1',
            tutorId: targetBooking?.tutorId || 'user-tutor-1',
            hostId: currentUser.id,
            hostReview: {
              ratings,
              average: Number(average.toFixed(1)),
              comment,
              submittedAt,
            },
            isRevealed: false,
          },
        ]
      })
    },
    simulateDoubleBlindReveal: (reviewId: string) => {
      const submittedAt = today()
      reviewsSetter((prev) =>
        prev.map((review) =>
          review.id === reviewId
            ? {
                ...review,
                isRevealed: true,
                revealedAt: submittedAt,
                hostReview: review.hostReview || {
                  ratings: { petBehavior: 5, medicalAccuracy: 5, punctuality: 5 },
                  average: 5.0,
                  comment:
                    'Hospedagem exemplar! O pet foi super calmo e o tutor seguiu todas as regras da casa.',
                  submittedAt,
                },
              }
            : review,
        ),
      )
      toast({
        title: '🎉 Prazo expirado / Avaliação completada!',
        description: 'As avaliações foram reveladas para ambas as partes.',
      })
    },
  }
}
