import type { NearbyDogWalker } from '@/hooks/useNearbyDogWalkers'
import type { DogWalkerListing } from '@/types'

export const WALKER_TREND_LIMIT = 5
export const WALK_EXPIRED_VISIBLE_MS = 30 * 60 * 1000

export function hasWalkerReputation(walker: Pick<DogWalkerListing, 'reviewsCount'>) {
  return walker.reviewsCount > 0
}

export function formatWalkerRating(walker: Pick<DogWalkerListing, 'rating' | 'reviewsCount'>) {
  if (!hasWalkerReputation(walker)) return 'Novo'
  const rating = walker.rating.toFixed(1).replace('.', ',')
  const countLabel = walker.reviewsCount === 1 ? '1 avaliação' : `${walker.reviewsCount} avaliações`
  return `${rating} · ${countLabel}`
}

export function compareWalkersByReputation(
  left: Pick<DogWalkerListing, 'rating' | 'reviewsCount' | 'displayName'>,
  right: Pick<DogWalkerListing, 'rating' | 'reviewsCount' | 'displayName'>,
) {
  const leftRated = hasWalkerReputation(left)
  const rightRated = hasWalkerReputation(right)
  if (leftRated !== rightRated) return leftRated ? -1 : 1
  if (leftRated && rightRated) {
    if (right.rating !== left.rating) return right.rating - left.rating
    if (right.reviewsCount !== left.reviewsCount) return right.reviewsCount - left.reviewsCount
  }
  return left.displayName.localeCompare(right.displayName, 'pt-BR')
}

export function pickTrendingWalkers(walkers: NearbyDogWalker[], limit = WALKER_TREND_LIMIT) {
  return [...walkers]
    .filter((walker) => hasWalkerReputation(walker))
    .sort(compareWalkersByReputation)
    .slice(0, limit)
}

export function sortWalkersForSearch(walkers: NearbyDogWalker[]) {
  return [...walkers].sort((left, right) => {
    const reputation = compareWalkersByReputation(left, right)
    if (hasWalkerReputation(left) || hasWalkerReputation(right)) return reputation
    if (left.distanceKm == null && right.distanceKm == null) return reputation
    if (left.distanceKm == null) return 1
    if (right.distanceKm == null) return -1
    return left.distanceKm - right.distanceKm
  })
}

export function formatOfferClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
