import { DoubleBlindReview } from '@/types'
import { formatBrDate, isoFromToday } from '@/lib/dates'

export const MOCK_REVIEWS: DoubleBlindReview[] = [
  // 1. Partial double-blind review for book-completed-1: tutor submitted, host has NOT submitted yet
  {
    id: 'rev-1',
    bookingId: 'book-completed-1',
    listingId: 'list-1',
    tutorId: 'user-tutor-1',
    hostId: 'user-host-1',
    tutorReview: {
      ratings: {
        care: 5,
        cleanliness: 5,
        communication: 5,
        safety: 5,
      },
      average: 5.0,
      comment:
        'Experiência impecável! O Rodrigo e a Camila mandavam fotos o dia todo, o Thor voltou feliz e escovado. Recomendo de olhos fechados!',
      submittedAt: formatBrDate(isoFromToday(-15)),
    },
    // hostReview is undefined yet!
    isRevealed: false,
  },
  // 2. Full revealed double-blind review for book-completed-2: both submitted!
  {
    id: 'rev-2',
    bookingId: 'book-completed-2',
    listingId: 'list-2',
    tutorId: 'user-tutor-1',
    hostId: 'user-host-2',
    tutorReview: {
      ratings: {
        care: 5,
        cleanliness: 5,
        communication: 5,
        safety: 5,
      },
      average: 5.0,
      comment:
        'A Dra. Beatriz é um anjo na terra. Cuidou da Mia com carinho e precisão cirúrgica no horário do sachê. Apartamento perfeito!',
      submittedAt: formatBrDate(isoFromToday(-36)),
    },
    hostReview: {
      ratings: {
        petBehavior: 5,
        medicalAccuracy: 5,
        punctuality: 5,
      },
      average: 5.0,
      comment:
        'A Mia é uma gatinha doce e muito educada! Carolina foi super pontual e deixou todas as instruções e carteira de vacinas em dia. Será um prazer recebê-las novamente!',
      submittedAt: formatBrDate(isoFromToday(-35)),
    },
    isRevealed: true,
    revealedAt: formatBrDate(isoFromToday(-35)),
  },
]

