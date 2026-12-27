import { requireSupabase } from '@/lib/requireSupabase'
import {
  LIVE_WALK_STATUSES,
  OPEN_WALK_STATUSES,
  WALK_COMPLETED_VISIBLE_MS,
  WALK_EXPIRED_VISIBLE_MS,
  WALK_CONTACT_STATUSES,
  type DogWalkRequestStatus,
} from '@/lib/dogWalkerRequest'

export interface DogWalkRequest {
  id: string
  tutorId: string
  walkerId: string | null
  petId: string
  petName: string
  petSize: string
  tutorName: string
  tutorPhone: string
  walkerName: string
  tutorLatitude: number
  tutorLongitude: number
  status: DogWalkRequestStatus
  expiresAt: string
  createdAt: string
  updatedAt: string
}

interface DogWalkRequestRow {
  id: string
  tutor_id: string
  walker_id: string | null
  pet_id: string
  pet_name: string
  pet_size: string
  tutor_name: string
  tutor_phone: string
  walker_name: string
  tutor_latitude: number
  tutor_longitude: number
  status: DogWalkRequestStatus
  expires_at: string
  created_at: string
  updated_at: string
}

function mapRequest(row: DogWalkRequestRow): DogWalkRequest {
  return {
    id: row.id,
    tutorId: row.tutor_id,
    walkerId: row.walker_id,
    petId: row.pet_id,
    petName: row.pet_name,
    petSize: row.pet_size,
    tutorName: row.tutor_name,
    tutorPhone: WALK_CONTACT_STATUSES.includes(row.status) ? row.tutor_phone : '',
    walkerName: row.walker_name,
    tutorLatitude: Number(row.tutor_latitude),
    tutorLongitude: Number(row.tutor_longitude),
    status: row.status,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

const REQUEST_SELECT =
  'id, tutor_id, walker_id, pet_id, pet_name, pet_size, tutor_name, tutor_phone, walker_name, tutor_latitude, tutor_longitude, status, expires_at, created_at, updated_at'

export async function requestDogWalk(
  petId: string,
  latitude: number,
  longitude: number,
  walkerId?: string,
) {
  const { data, error } = await requireSupabase().rpc('request_dog_walk', {
    p_pet_id: petId,
    p_latitude: latitude,
    p_longitude: longitude,
    p_walker_id: walkerId ?? null,
  })
  if (error) throw new Error(error.message)
  return String(data)
}

export async function respondDogWalkRequest(requestId: string, accept: boolean) {
  const { error } = await requireSupabase().rpc('respond_dog_walk_request', {
    p_request_id: requestId,
    p_accept: accept,
  })
  if (error) throw new Error(error.message)
}

export async function cancelDogWalkRequest(requestId: string) {
  const { error } = await requireSupabase().rpc('cancel_dog_walk_request', {
    p_request_id: requestId,
  })
  if (error) throw new Error(error.message)
}

export async function syncDogWalkRequest(requestId: string) {
  const { error } = await requireSupabase().rpc('sync_dog_walk_request', {
    p_request_id: requestId,
  })
  if (error) throw new Error(error.message)
}

export async function advanceDogWalkRequest(requestId: string, status: DogWalkRequestStatus) {
  const { error } = await requireSupabase().rpc('advance_dog_walk_request', {
    p_request_id: requestId,
    p_status: status,
  })
  if (error) throw new Error(error.message)
}

export async function loadOpenTutorWalkRequest(tutorId: string) {
  const { data, error } = await requireSupabase()
    .from('dog_walker_requests')
    .select(REQUEST_SELECT)
    .eq('tutor_id', tutorId)
    .in('status', OPEN_WALK_STATUSES)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapRequest(data as DogWalkRequestRow) : null
}

export async function loadTutorWalkSession(tutorId: string) {
  const open = await loadOpenTutorWalkRequest(tutorId)
  if (open) return open

  const { data, error } = await requireSupabase()
    .from('dog_walker_requests')
    .select(REQUEST_SELECT)
    .eq('tutor_id', tutorId)
    .eq('status', 'completed')
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(error.message)
  if (data) {
    const completed = mapRequest(data as DogWalkRequestRow)
    const ageMs = Date.now() - new Date(completed.updatedAt).getTime()
    if (ageMs <= WALK_COMPLETED_VISIBLE_MS) return completed
  }

  return loadRecentUnavailableWalk(tutorId)
}

async function loadRecentUnavailableWalk(tutorId: string) {
  const { data, error } = await requireSupabase()
    .from('dog_walker_requests')
    .select(REQUEST_SELECT)
    .eq('tutor_id', tutorId)
    .in('status', ['expired', 'declined'])
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null

  const expired = mapRequest(data as DogWalkRequestRow)
  const expiredAgeMs = Date.now() - new Date(expired.updatedAt).getTime()
  return expiredAgeMs <= WALK_EXPIRED_VISIBLE_MS ? expired : null
}

export async function listPendingWalkerRequests(walkerId: string) {
  const { data, error } = await requireSupabase()
    .from('dog_walker_requests')
    .select(REQUEST_SELECT)
    .eq('walker_id', walkerId)
    .eq('status', 'pending')
    .order('offered_at', { ascending: false })
  if (error) throw new Error(error.message)
  return ((data ?? []) as DogWalkRequestRow[]).map(mapRequest)
}

export async function listLiveWalkerRequests(walkerId: string) {
  const { data, error } = await requireSupabase()
    .from('dog_walker_requests')
    .select(REQUEST_SELECT)
    .eq('walker_id', walkerId)
    .in('status', LIVE_WALK_STATUSES)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return ((data ?? []) as DogWalkRequestRow[]).map(mapRequest)
}

export function subscribeDogWalkRequests(channelName: string, onChange: () => void) {
  const client = requireSupabase()
  const channel = client
    .channel(channelName)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'dog_walker_requests' }, () => {
      onChange()
    })
    .subscribe()

  return () => {
    void client.removeChannel(channel)
  }
}
