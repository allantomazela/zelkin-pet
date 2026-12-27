import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { WalkReviewForm } from '@/components/dogWalker/WalkReviewForm'
import { WalkSearchTimer } from '@/components/dogWalker/WalkSearchTimer'
import { WalkTrackingPanel } from '@/components/dogWalker/WalkTrackingPanel'
import { WalkUnavailableNotice } from '@/components/dogWalker/WalkUnavailableNotice'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { needsTutorRegistration } from '@/lib/registrationAccess'
import { isLiveWalkStatus, remainingOfferSeconds, WALK_REQUEST_SYNC_MS } from '@/lib/dogWalkerRequest'
import type { GeoPoint } from '@/lib/dogWalkerPresence'
import {
  cancelDogWalkRequest,
  loadTutorWalkSession,
  requestDogWalk,
  subscribeDogWalkRequests,
  syncDogWalkRequest,
  type DogWalkRequest,
} from '@/services/dogWalkerRequests'
import { findReviewForWalkRequest, submitDogWalkerReview } from '@/services/dogWalkerReviews'
import type { NearbyDogWalker } from '@/hooks/useNearbyDogWalkers'

interface WalkRequestPanelProps {
  tutorLocation: GeoPoint | null
  selectedWalker: NearbyDogWalker | null
  liveNearbyCount: number
}

export function WalkRequestPanel({
  tutorLocation,
  selectedWalker,
  liveNearbyCount,
}: WalkRequestPanelProps) {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { currentUser, isAuthenticated, pets } = useData()
  const dogs = useMemo(
    () => pets.filter((pet) => pet.ownerId === currentUser.id && pet.species === 'cachorro'),
    [currentUser.id, pets],
  )
  const [petId, setPetId] = useState('')
  const [request, setRequest] = useState<DogWalkRequest | null>(null)
  const [dismissedId, setDismissedId] = useState('')
  const [busy, setBusy] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [reviewed, setReviewed] = useState(false)

  useEffect(() => {
    if (!petId && dogs[0]) setPetId(dogs[0].id)
  }, [dogs, petId])

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false

    const reload = async () => {
      const open = await loadTutorWalkSession(currentUser.id)
      if (open?.status === 'pending') await syncDogWalkRequest(open.id)
      const next = await loadTutorWalkSession(currentUser.id)
      if (cancelled) return
      if (next && next.id === dismissedId && next.status !== 'pending') {
        setRequest(null)
        return
      }
      setRequest(next)
    }

    void reload().catch(() => undefined)
    const unsubscribe = subscribeDogWalkRequests(`tutor-walk-${currentUser.id}`, () => {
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
  }, [currentUser.id, dismissedId, isAuthenticated])

  useEffect(() => {
    if (!request || request.status !== 'pending') return
    const tick = () => {
      setSecondsLeft(remainingOfferSeconds(request.expiresAt))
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

  useEffect(() => {
    if (!request || request.status !== 'completed') {
      setReviewed(false)
      return
    }
    let cancelled = false
    findReviewForWalkRequest(request.id)
      .then((review) => {
        if (!cancelled) setReviewed(Boolean(review))
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [request])

  const startRequest = async (walkerId?: string) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/dog-walkers' } })
      return
    }
    if (needsTutorRegistration(currentUser)) {
      navigate('/cadastro', { state: { from: '/dog-walkers' } })
      return
    }
    if (!tutorLocation) {
      toast({ title: 'Ative a localização para pedir o passeio.', variant: 'destructive' })
      return
    }
    if (!petId) {
      toast({ title: 'Cadastre um cão para pedir o passeio.', variant: 'destructive' })
      return
    }
    if (liveNearbyCount === 0) {
      toast({
        title: 'Nenhum dog walker disponível na sua região',
        description: 'Não há parceiro ao vivo nesta localidade agora.',
        variant: 'destructive',
      })
      return
    }

    setBusy(true)
    try {
      await requestDogWalk(petId, tutorLocation.latitude, tutorLocation.longitude, walkerId)
      setDismissedId('')
      setRequest(await loadTutorWalkSession(currentUser.id))
      toast({ title: 'Pedido enviado', description: 'Estamos buscando um dog walker na sua região.' })
    } catch (error) {
      toast({
        title: 'Não foi possível pedir o passeio',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setBusy(false)
    }
  }

  const cancelRequest = async () => {
    if (!request) return
    setBusy(true)
    try {
      await cancelDogWalkRequest(request.id)
      setRequest(null)
      toast({ title: 'Pedido cancelado' })
    } catch (error) {
      toast({
        title: 'Não foi possível cancelar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setBusy(false)
    }
  }

  const submitReview = async (rating: number, comment: string) => {
    if (!request) return
    setBusy(true)
    try {
      await submitDogWalkerReview(request.id, rating, comment)
      setReviewed(true)
      toast({ title: 'Avaliação enviada', description: 'A reputação do dog walker foi atualizada.' })
    } catch (error) {
      toast({
        title: 'Não foi possível avaliar',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setBusy(false)
    }
  }

  if (request && (isLiveWalkStatus(request.status) || request.status === 'completed')) {
    return (
      <div className="space-y-3">
        <WalkTrackingPanel
          request={request}
          tutorLocation={tutorLocation}
          busy={busy}
          onCancel={() => void cancelRequest()}
          onDismiss={() => {
            setDismissedId(request.id)
            setRequest(null)
          }}
        />
        {request.status === 'completed' && !reviewed ? (
          <WalkReviewForm
            walkerName={request.walkerName}
            busy={busy}
            onSubmit={submitReview}
          />
        ) : null}
        {request.status === 'completed' && reviewed ? (
          <p className="rounded-2xl border border-[#E3D6EC] bg-white p-3 text-sm text-[#66547A]">
            Avaliação enviada. Obrigado por atualizar a reputação do dog walker.
          </p>
        ) : null}
      </div>
    )
  }

  if (request?.status === 'pending') {
    return (
      <div className="space-y-3 rounded-[24px] border border-[#E3D6EC] bg-white p-4">
        <WalkSearchTimer
          secondsLeft={secondsLeft}
          elapsedSeconds={elapsedSeconds}
          walkerName={request.walkerName}
          petName={request.petName}
        />
        <Button type="button" variant="outline" disabled={busy} onClick={() => void cancelRequest()}>
          Cancelar pedido
        </Button>
      </div>
    )
  }

  if (request && (request.status === 'expired' || request.status === 'declined')) {
    return (
      <WalkUnavailableNotice
        onRetry={() => {
          setDismissedId(request.id)
          setRequest(null)
        }}
      />
    )
  }

  const regionEmpty = Boolean(tutorLocation) && liveNearbyCount === 0

  return (
    <div className="space-y-3 rounded-[24px] border border-[#E3D6EC] bg-white p-4">
      <p className="font-bold text-[#35124A]">Pedir passeio</p>
      {!isAuthenticated ? (
        <p className="text-sm text-[#66547A]">Entre na sua conta para pedir o passeio pela plataforma.</p>
      ) : dogs.length === 0 ? (
        <p className="text-sm text-[#66547A]">
          Cadastre um cão para pedir o passeio.{' '}
          <Link to="/pets/novo" className="font-semibold text-[#5E2B7E]">
            Cadastrar pet
          </Link>
        </p>
      ) : (
        <label className="block text-sm text-[#35124A]">
          Cão
          <select
            value={petId}
            onChange={(event) => setPetId(event.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[#E3D6EC] bg-white px-3"
          >
            {dogs.map((dog) => (
              <option key={dog.id} value={dog.id}>
                {dog.name} · {dog.size}
              </option>
            ))}
          </select>
        </label>
      )}
      {regionEmpty ? (
        <p className="rounded-2xl bg-[#FAF5FC] p-3 text-sm text-[#35124A]">
          Não há dog walker disponível na sua região ou localidade agora.
        </p>
      ) : (
        <p className="text-xs text-[#66547A]">
          Buscamos um parceiro próximo. Entre os que estão na mesma faixa de distância, vale a melhor
          reputação.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={busy || (isAuthenticated && (dogs.length === 0 || regionEmpty))}
          onClick={() => void startRequest()}
          className="bg-[#35124A] font-bold text-white hover:bg-[#4A1C66]"
        >
          {!isAuthenticated ? 'Entrar para pedir' : 'Pedir passeio próximo'}
        </Button>
        {selectedWalker?.isLive ? (
          <Button
            type="button"
            disabled={busy || (isAuthenticated && dogs.length === 0)}
            onClick={() => void startRequest(selectedWalker.userId)}
            className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
          >
            Pedir {selectedWalker.displayName}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
