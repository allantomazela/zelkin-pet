import { useEffect, useState } from 'react'
import { remainingSearchSeconds, WALK_REQUEST_SYNC_MS } from '@/lib/dogWalkerRequest'
import {
  loadDogWalkRequest,
  loadTutorWalkSession,
  subscribeDogWalkRequests,
  syncDogWalkRequest,
  type DogWalkRequest,
} from '@/services/dogWalkerRequests'

interface UseTutorWalkSessionOptions {
  tutorId: string
  enabled: boolean
  onSearchEnded: () => void
}

export function useTutorWalkSession({ tutorId, enabled, onSearchEnded }: UseTutorWalkSessionOptions) {
  const [request, setRequest] = useState<DogWalkRequest | null>(null)
  const [dismissedId, setDismissedId] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const dismissRequest = () => {
    if (request) setDismissedId(request.id)
    setRequest(null)
  }

  useEffect(() => {
    if (!enabled) {
      setRequest(null)
      return
    }

    let cancelled = false
    let watchingSearchId = ''

    const reload = async () => {
      const current = await loadTutorWalkSession(tutorId)
      if (current?.status === 'pending') {
        watchingSearchId = current.id
        await syncDogWalkRequest(current.id)
      }

      const next = await loadTutorWalkSession(tutorId)
      if (cancelled) return

      if (watchingSearchId && next?.status !== 'pending') {
        const ended = await loadDogWalkRequest(watchingSearchId)
        watchingSearchId = ''
        if (!cancelled && (ended?.status === 'expired' || ended?.status === 'declined')) {
          onSearchEnded()
        }
      }

      if (next && next.id === dismissedId && next.status !== 'pending') {
        setRequest(null)
        return
      }

      if (!cancelled) setRequest(next)
    }

    void reload().catch(() => undefined)
    const unsubscribe = subscribeDogWalkRequests(`tutor-walk-${tutorId}`, () => {
      void reload().catch(() => undefined)
    })
    const timer = window.setInterval(() => {
      void reload().catch(() => undefined)
    }, WALK_REQUEST_SYNC_MS)

    return () => {
      cancelled = true
      unsubscribe()
      window.clearInterval(timer)
    }
  }, [dismissedId, enabled, onSearchEnded, tutorId])

  useEffect(() => {
    if (!request || request.status !== 'pending') return
    const tick = () => {
      setSecondsLeft(remainingSearchSeconds(request.createdAt, request.expiresAt))
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - new Date(request.createdAt).getTime()) / 1000)))
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [request])

  useEffect(() => {
    if (!request || request.status !== 'pending' || secondsLeft > 0) return
    void syncDogWalkRequest(request.id).catch(() => undefined)
  }, [request, secondsLeft])

  return { request, setRequest, dismissRequest, secondsLeft, elapsedSeconds }
}
