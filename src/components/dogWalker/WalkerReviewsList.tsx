import { WalkerRatingBadge } from '@/components/dogWalker/WalkerRatingBadge'
import type { DogWalkerReview } from '@/services/dogWalkerReviews'
import type { DogWalkerListing } from '@/types'

interface WalkerReviewsListProps {
  walker: Pick<DogWalkerListing, 'rating' | 'reviewsCount'>
  reviews: DogWalkerReview[]
}

export function WalkerReviewsList({ walker, reviews }: WalkerReviewsListProps) {
  return (
    <div className="space-y-3 rounded-3xl border border-[#E3D6EC] bg-white p-6 card-shadow">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#35124A]">Reputação</h2>
        <WalkerRatingBadge walker={walker} />
      </div>
      {reviews.length === 0 ? (
        <p className="text-sm text-[#66547A]">Este dog walker ainda não recebeu avaliações.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-2xl bg-[#FAF5FC] p-3">
              <p className="text-sm font-bold text-[#35124A]">{review.rating.toFixed(1).replace('.', ',')}</p>
              {review.comment ? <p className="mt-1 text-sm text-[#66547A]">{review.comment}</p> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
