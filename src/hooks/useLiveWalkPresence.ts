import { useEffect, useState } from 'react'
import { WALKER_PRESENCE_HEARTBEAT_MS } from '@/lib/dogWalkerPresence'
import {
  loadWalkerPresenceById,
  subscribeWalkerPresence,
  type DogWalkerPresence,
} from '@/services/dogWalkerPresence'

export function useLiveWalkPresence(walkerId: string | null, requestId: string) {
  const [presence, setPresence] = useState<DogWalkerPresence | null>(null)

  useEffect(() => {
    if (!walkerId) {
      setPresence(null)
      return
    }

    let cancelled = false
    const reload = () => {
      void loadWalkerPresenceById(walkerId)
        .then((row) => {
          if (!cancelled) setPresence(row)
        })
        .catch(() => undefined)
    }

    reload()
    const unsubscribe = subscribeWalkerPresence(reload, `walk-presence-${requestId}`)
    const timer = window.setInterval(reload, WALKER_PRESENCE_HEARTBEAT_MS)

    return () => {
      cancelled = true
      unsubscribe()
      window.clearInterval(timer)
    }
  }, [requestId, walkerId])

  return presence
}
