import { Star } from 'lucide-react'
import { formatWalkerRating, hasWalkerReputation } from '@/lib/dogWalkerReputation'
import type { DogWalkerListing } from '@/types'

interface WalkerRatingBadgeProps {
  walker: Pick<DogWalkerListing, 'rating' | 'reviewsCount'>
}

export function WalkerRatingBadge({ walker }: WalkerRatingBadgeProps) {
  const rated = hasWalkerReputation(walker)
  return (
    <p className={`inline-flex items-center gap-1 text-xs font-semibold ${rated ? 'text-[#35124A]' : 'text-[#66547A]'}`}>
      <Star className={`h-3.5 w-3.5 ${rated ? 'fill-[#EAB308] text-[#EAB308]' : 'text-[#C4B4D4]'}`} />
      {formatWalkerRating(walker)}
    </p>
  )
}
