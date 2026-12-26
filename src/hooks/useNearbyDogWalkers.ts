import { useCallback, useEffect, useMemo, useState } from 'react'
import { getCurrentCoordinates, getLocationErrorMessage } from '@/lib/currentLocation'
import {
  distanceKm,
  WALKER_NEARBY_RADIUS_KM,
  WALKER_PRESENCE_REFRESH_MS,
  type GeoPoint,
} from '@/lib/dogWalkerPresence'
import { listPublicDogWalkers } from '@/services/dogWalkers'
import {
  listAvailableWalkerPresence,
  subscribeWalkerPresence,
  type DogWalkerPresence,
} from '@/services/dogWalkerPresence'
import type { DogWalkerListing } from '@/types'

export interface NearbyDogWalker extends DogWalkerListing {
  distanceKm?: number
  isLive: boolean
  latitude?: number
  longitude?: number
}

export function useNearbyDogWalkers() {
  const [walkers, setWalkers] = useState<DogWalkerListing[]>([])
  const [presence, setPresence] = useState<DogWalkerPresence[]>([])
  const [tutorLocation, setTutorLocation] = useState<GeoPoint | null>(null)
  const [onlyNearby, setOnlyNearby] = useState(false)
  const [locating, setLocating] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [locationError, setLocationError] = useState('')

  const reload = useCallback(async () => {
    const [listingRows, presenceRows] = await Promise.all([
      listPublicDogWalkers(),
      listAvailableWalkerPresence(),
    ])
    setWalkers(listingRows)
    setPresence(presenceRows)
  }, [])

  useEffect(() => {
    let cancelled = false
    reload()
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Não foi possível carregar o diretório.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    const refreshPresence = () => {
      void listAvailableWalkerPresence()
        .then((rows) => {
          if (!cancelled) setPresence(rows)
        })
        .catch(() => undefined)
    }

    const unsubscribe = subscribeWalkerPresence(refreshPresence)
    const refreshTimer = window.setInterval(refreshPresence, WALKER_PRESENCE_REFRESH_MS)

    return () => {
      cancelled = true
      unsubscribe()
      window.clearInterval(refreshTimer)
    }
  }, [reload])

  const locateTutor = useCallback(async () => {
    setLocating(true)
    setLocationError('')
    try {
      const coords = await getCurrentCoordinates({ highAccuracy: true })
      setTutorLocation({ latitude: coords.latitude, longitude: coords.longitude })
      setOnlyNearby(true)
    } catch (locateError) {
      setLocationError(getLocationErrorMessage(locateError))
    } finally {
      setLocating(false)
    }
  }, [])

  useEffect(() => {
    void locateTutor()
  }, [locateTutor])

  const nearbyWalkers = useMemo(() => {
    const presenceById = new Map(presence.map((item) => [item.userId, item]))
    return walkers
      .map((walker) => {
        const live = presenceById.get(walker.userId)
        const point = live ? { latitude: live.latitude, longitude: live.longitude } : null
        return {
          ...walker,
          isLive: Boolean(live),
          latitude: live?.latitude,
          longitude: live?.longitude,
          distanceKm: tutorLocation && point ? distanceKm(tutorLocation, point) : undefined,
        }
      })
      .sort((left, right) => {
        if (left.distanceKm == null && right.distanceKm == null) {
          return left.displayName.localeCompare(right.displayName, 'pt-BR')
        }
        if (left.distanceKm == null) return 1
        if (right.distanceKm == null) return -1
        return left.distanceKm - right.distanceKm
      })
  }, [presence, tutorLocation, walkers])

  return {
    nearbyWalkers,
    tutorLocation,
    onlyNearby,
    locating,
    loading,
    error,
    locationError,
    radiusKm: WALKER_NEARBY_RADIUS_KM,
    setOnlyNearby,
    locateTutor,
  }
}
