import { Star } from 'lucide-react'

interface ListingRatingProps {
  rating: number
  reviewsCount: number
  compact?: boolean
}

export function ListingRating({ rating, reviewsCount, compact = false }: ListingRatingProps) {
  if (reviewsCount <= 0) {
    return <span className="text-xs font-bold text-gray-500">Novo</span>
  }

  return (
    <div className="flex items-center gap-1 flex-shrink-0">
      <Star className="w-3.5 h-3.5 fill-[#EAB308] text-[#EAB308]" />
      <span className={`font-bold text-gray-900 ${compact ? 'text-xs' : 'text-sm'}`}>
        {rating.toFixed(2)}
      </span>
      <span className="text-[11px] text-gray-400">({reviewsCount})</span>
    </div>
  )
}
