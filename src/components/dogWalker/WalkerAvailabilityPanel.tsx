import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { getCurrentCoordinates, getLocationErrorMessage, watchCurrentCoordinates } from '@/lib/currentLocation'
import { WALKER_PRESENCE_HEARTBEAT_MS, type GeoPoint } from '@/lib/dogWalkerPresence'
import {
  loadOwnWalkerPresence,
  updateOwnWalkerWalkPresence,
  upsertOwnWalkerPresence,
} from '@/services/dogWalkerPresence'

interface WalkerAvailabilityPanelProps {
  userId: string
  listingActive: boolean
  liveWalk?: boolean
}

export function WalkerAvailabilityPanel({
  userId,
  listingActive,
  liveWalk = false,
}: WalkerAvailabilityPanelProps) {
  const { toast } = useToast()
  const [available, setAvailable] = useState(false)
  const [sharing, setSharing] = useState(false)
  const lastPoint = useRef<GeoPoint | null>(null)
  const lastSentAt = useRef(0)

  const publishPoint = async (point: GeoPoint, isAvailable: boolean) => {
    lastPoint.current = point
    lastSentAt.current = Date.now()
    if (liveWalk) {
      await updateOwnWalkerWalkPresence(point.latitude, point.longitude)
      return
    }
    await upsertOwnWalkerPresence(point.latitude, point.longitude, isAvailable)
  }

  const goOffline = async () => {
    await upsertOwnWalkerPresence(0, 0, false)
    setAvailable(false)
  }

  useEffect(() => {
    let cancelled = false
    loadOwnWalkerPresence(userId)
      .then(async (row) => {
        if (cancelled || !row) return
        lastPoint.current = { latitude: row.latitude, longitude: row.longitude }
        if (liveWalk || !row.isAvailable || !listingActive) {
          setAvailable(false)
          return
        }
        try {
          const coords = await getCurrentCoordinates({ highAccuracy: true })
          if (cancelled) return
          await publishPoint({ latitude: coords.latitude, longitude: coords.longitude }, true)
          if (!cancelled) setAvailable(true)
        } catch {
          await upsertOwnWalkerPresence(0, 0, false).catch(() => undefined)
          if (!cancelled) setAvailable(false)
        }
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [listingActive, liveWalk, userId])

  useEffect(() => {
    if (!liveWalk) return
    let cancelled = false

    const startWalkShare = async () => {
      try {
        const coords = await getCurrentCoordinates({ highAccuracy: true })
        if (cancelled) return
        await publishPoint({ latitude: coords.latitude, longitude: coords.longitude }, false)
        if (!cancelled) setAvailable(false)
      } catch {
        // Keep the last known point; the walk can continue with a stale pin.
      }
    }

    void startWalkShare()
    return () => {
      cancelled = true
    }
  }, [liveWalk])

  useEffect(() => {
    if (liveWalk) {
      const sendWalkHeartbeat = () => {
        const point = lastPoint.current
        if (!point) return
        void publishPoint(point, false).catch((error: unknown) => {
          toast({
            title: 'Não foi possível atualizar sua posição',
            description: error instanceof Error ? error.message : 'Tente novamente.',
            variant: 'destructive',
          })
        })
      }

      const stopWatching = watchCurrentCoordinates(
        (coords) => {
          lastPoint.current = { latitude: coords.latitude, longitude: coords.longitude }
          if (Date.now() - lastSentAt.current < WALKER_PRESENCE_HEARTBEAT_MS) return
          sendWalkHeartbeat()
        },
        (error) => {
          toast({
            title: 'Localização indisponível',
            description: getLocationErrorMessage(error),
            variant: 'destructive',
          })
        },
      )
      const heartbeatTimer = window.setInterval(sendWalkHeartbeat, WALKER_PRESENCE_HEARTBEAT_MS)
      return () => {
        stopWatching()
        window.clearInterval(heartbeatTimer)
      }
    }

    if (!available || !listingActive) return

    const sendHeartbeat = () => {
      const point = lastPoint.current
      if (!point) return
      void publishPoint(point, true).catch((error: unknown) => {
        toast({
          title: 'Não foi possível atualizar sua posição',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          variant: 'destructive',
        })
      })
    }

    const stopWatching = watchCurrentCoordinates(
      (coords) => {
        lastPoint.current = { latitude: coords.latitude, longitude: coords.longitude }
        if (Date.now() - lastSentAt.current < WALKER_PRESENCE_HEARTBEAT_MS) return
        sendHeartbeat()
      },
      (error) => {
        void goOffline().catch(() => undefined)
        toast({
          title: 'Localização indisponível',
          description: getLocationErrorMessage(error),
          variant: 'destructive',
        })
      },
    )
    const heartbeatTimer = window.setInterval(sendHeartbeat, WALKER_PRESENCE_HEARTBEAT_MS)

    return () => {
      stopWatching()
      window.clearInterval(heartbeatTimer)
    }
  }, [available, listingActive, liveWalk, toast])

  const toggleAvailability = async () => {
    if (liveWalk) {
      toast({
        title: 'Passeio em andamento',
        description: 'Conclua o passeio para voltar a aparecer no mapa público.',
      })
      return
    }
    if (!listingActive) {
      toast({
        title: 'Perfil pausado',
        description: 'Publique o perfil novamente para aparecer no mapa.',
        variant: 'destructive',
      })
      return
    }

    setSharing(true)
    try {
      if (available) {
        await goOffline()
        toast({ title: 'Você saiu do mapa' })
        return
      }

      const coords = await getCurrentCoordinates({ highAccuracy: true })
      await publishPoint({ latitude: coords.latitude, longitude: coords.longitude }, true)
      setAvailable(true)
      toast({
        title: 'Você está disponível',
        description: 'Tutores próximos poderão ver sua posição aproximada no mapa.',
      })
    } catch (error) {
      setAvailable(false)
      toast({
        title: 'Não foi possível alterar a disponibilidade',
        description: error instanceof Error ? error.message : getLocationErrorMessage(error),
        variant: 'destructive',
      })
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="space-y-3 rounded-3xl border border-[#E3D6EC] bg-white p-6">
      <h2 className="text-lg font-bold text-[#35124A]">Disponível no mapa</h2>
      <p className="text-sm leading-relaxed text-[#66547A]">
        Ao ficar disponível, o Zelkin Pet usa sua localização para mostrar uma posição aproximada aos
        tutores próximos. Você pode sair do mapa a qualquer momento.
      </p>
      <p className="text-sm text-[#66547A]">
        Status: {liveWalk ? 'Em passeio' : available ? 'Disponível agora' : 'Fora do mapa'}
      </p>
      <Button
        type="button"
        onClick={() => void toggleAvailability()}
        disabled={sharing || liveWalk}
        className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
      >
        {liveWalk ? 'Passeio em andamento' : available ? 'Sair do mapa' : 'Ficar disponível no mapa'}
      </Button>
    </div>
  )
}
