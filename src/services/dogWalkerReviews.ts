import { requireSupabase } from '@/lib/requireSupabase'

export interface DogWalkerReview {
  id: string
  requestId: string
  walkerId: string
  rating: number
  comment: string
  createdAt: string
}

interface DogWalkerReviewRow {
  id: string
  request_id: string
  walker_id: string
  rating: number
  comment: string
  created_at: string
}

function mapReview(row: DogWalkerReviewRow): DogWalkerReview {
  return {
    id: row.id,
    requestId: row.request_id,
    walkerId: row.walker_id,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  }
}

export async function listWalkerReviews(walkerId: string, limit = 8) {
  const { data, error } = await requireSupabase()
    .from('dog_walker_reviews')
    .select('id, request_id, walker_id, rating, comment, created_at')
    .eq('walker_id', walkerId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return ((data ?? []) as DogWalkerReviewRow[]).map(mapReview)
}

export async function findReviewForWalkRequest(requestId: string) {
  const { data, error } = await requireSupabase()
    .from('dog_walker_reviews')
    .select('id, request_id, walker_id, rating, comment, created_at')
    .eq('request_id', requestId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapReview(data as DogWalkerReviewRow) : null
}

export async function submitDogWalkerReview(requestId: string, rating: number, comment: string) {
  const { data, error } = await requireSupabase().rpc('submit_dog_walker_review', {
    p_request_id: requestId,
    p_rating: rating,
    p_comment: comment,
  })
  if (error) throw new Error(error.message)
  return String(data)
}
