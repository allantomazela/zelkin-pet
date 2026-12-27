import { requireSupabase } from '@/lib/requireSupabase'
import { isPresenceFresh, roundApproximateCoordinate } from '@/lib/dogWalkerPresence'

export interface DogWalkerPresence {
  userId: string
  latitude: number
  longitude: number
  isAvailable: boolean
  updatedAt: string
}

interface DogWalkerPresenceRow {
  user_id: string
  latitude: number
  longitude: number
  is_available: boolean
  updated_at: string
}

function mapPresence(row: DogWalkerPresenceRow): DogWalkerPresence {
  return {
    userId: row.user_id,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    isAvailable: row.is_available,
    updatedAt: row.updated_at,
  }
}

export async function listAvailableWalkerPresence() {
  const { data, error } = await requireSupabase()
    .from('dog_walker_presence')
    .select('user_id, latitude, longitude, is_available, updated_at')
    .eq('is_available', true)
  if (error) throw new Error(error.message)
  return ((data ?? []) as DogWalkerPresenceRow[])
    .map(mapPresence)
    .filter((item) => isPresenceFresh(item.updatedAt))
}

export async function loadOwnWalkerPresence(userId: string) {
  return loadWalkerPresenceById(userId)
}

export async function loadWalkerPresenceById(userId: string) {
  const { data, error } = await requireSupabase()
    .from('dog_walker_presence')
    .select('user_id, latitude, longitude, is_available, updated_at')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data ? mapPresence(data as DogWalkerPresenceRow) : null
}

export async function upsertOwnWalkerPresence(
  latitude: number,
  longitude: number,
  isAvailable: boolean,
) {
  const { error } = await requireSupabase().rpc('upsert_own_walker_presence', {
    p_latitude: roundApproximateCoordinate(latitude),
    p_longitude: roundApproximateCoordinate(longitude),
    p_available: isAvailable,
  })
  if (error) throw new Error(error.message)
}

export async function updateOwnWalkerWalkPresence(latitude: number, longitude: number) {
  const { error } = await requireSupabase().rpc('update_own_walker_walk_presence', {
    p_latitude: roundApproximateCoordinate(latitude),
    p_longitude: roundApproximateCoordinate(longitude),
  })
  if (error) throw new Error(error.message)
}

export function subscribeWalkerPresence(onChange: () => void, channelName = 'dog-walker-presence') {
  const client = requireSupabase()
  const channel = client
    .channel(channelName)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'dog_walker_presence' }, () => {
      onChange()
    })
    .subscribe()

  return () => {
    void client.removeChannel(channel)
  }
}
