import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { WalkerActiveWalkCard } from '@/components/dogWalker/WalkerActiveWalkCard'
import { useToast } from '@/hooks/use-toast'
import { remainingOfferSeconds, WALK_REQUEST_SYNC_MS } from '@/lib/dogWalkerRequest'
import type { DogWalkRequestStatus } from '@/lib/dogWalkerRequest'
import {
  advanceDogWalkRequest,
  listLiveWalkerRequests,
  listPendingWalkerRequests,
  respondDogWalkRequest,
  subscribeDogWalkRequests,
  syncDogWalkRequest,
  type DogWalkRequest,
} from '@/services/dogWalkerRequests'

interface WalkerIncomingRequestsProps {
  walkerId: string
  onLiveWalkChange?: (active: boolean) => void
}

export function WalkerIncomingRequests({ walkerId, onLiveWalkChange }: WalkerIncomingRequestsProps) {
  const { toast } = useToast()
  const [pending, setPending] = useState<DogWalkRequest[]>([])
  const [live, setLive] = useState<DogWalkRequest[]>([])
  const [busyId, setBusyId] = useState('')
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    let cancelled = false

    const reload = async () => {
      const pendingRows = await listPendingWalkerRequests(walkerId)
      await Promise.all(pendingRows.map((row) => syncDogWalkRequest(row.id)))
      const [nextPending, nextLive] = await Promise.all([
        listPendingWalkerRequests(walkerId),
        listLiveWalkerRequests(walkerId),
      ])
      if (!cancelled) {
        setPending(nextPending)
        setLive(nextLive)
        onLiveWalkChange?.(nextLive.length > 0)
      }
    }

    void reload().catch(() => undefined)
    const unsubscribe = subscribeDogWalkRequests(`walker-walk-${walkerId}`, () => {
      void reload().catch(() => undefined)
    })
    const poll = window.setInterval(() => {
      void reload().catch(() => undefined)
    }, WALK_REQUEST_SYNC_MS)
    const clock = window.setInterval(() => setNow(Date.now()), 1000)

    return () => {
      cancelled = true
      unsubscribe()
      window.clearInterval(poll)
      window.clearInterval(clock)
    }
  }, [onLiveWalkChange, walkerId])

  const respond = async (requestId: string, accept: boolean) => {
    setBusyId(requestId)
    try {
      await respondDogWalkRequest(requestId, accept)
      toast({ title: accept ? 'Passeio aceito' : 'Pedido recusado' })
    } catch (error) {
      toast({
        title: 'Não foi possível responder',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setBusyId('')
    }
  }

  const advance = async (requestId: string, status: DogWalkRequestStatus) => {
    setBusyId(requestId)
    try {
      await advanceDogWalkRequest(requestId, status)
      toast({ title: status === 'completed' ? 'Passeio concluído' : 'Status do passeio atualizado' })
    } catch (error) {
      toast({
        title: 'Não foi possível atualizar o passeio',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setBusyId('')
    }
  }

  if (pending.length === 0 && live.length === 0) {
    return (
      <div className="rounded-3xl border border-[#E3D6EC] bg-white p-6">
        <h2 className="text-lg font-bold text-[#35124A]">Pedidos de passeio</h2>
        <p className="mt-2 text-sm text-[#66547A]">
          Quando um tutor pedir, o chamado aparece aqui para você aceitar ou recusar.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {pending.map((request) => (
        <div key={request.id} className="space-y-3 rounded-3xl border border-[#FFD2C9] bg-white p-6">
          <p className="text-sm font-semibold text-[#5E2B7E]">Novo pedido · {remainingOfferSeconds(request.expiresAt, now)}s</p>
          <h2 className="text-lg font-bold text-[#35124A]">
            {request.tutorName} pediu passeio para {request.petName}
          </h2>
          <p className="text-sm text-[#66547A]">Porte {request.petSize}. Aceite só se puder atender agora.</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={busyId === request.id}
              onClick={() => void respond(request.id, true)}
              className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
            >
              Aceitar
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busyId === request.id}
              onClick={() => void respond(request.id, false)}
            >
              Recusar
            </Button>
          </div>
        </div>
      ))}
      {live.map((request) => (
        <WalkerActiveWalkCard
          key={request.id}
          request={request}
          busy={busyId === request.id}
          onAdvance={(status) => void advance(request.id, status)}
        />
      ))}
    </div>
  )
}
