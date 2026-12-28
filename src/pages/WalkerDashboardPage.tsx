import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { PageMeta } from '@/components/seo/PageMeta'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { describeWalkerAvailability } from '@/lib/dogWalker'
import { WalkerRatingBadge } from '@/components/dogWalker/WalkerRatingBadge'
import { canOperateAsWalker } from '@/lib/registrationAccess'
import { WalkerAvailabilityPanel } from '@/components/dogWalker/WalkerAvailabilityPanel'
import { WalkerIncomingRequests } from '@/components/dogWalker/WalkerIncomingRequests'
import { loadOwnDogWalkerListing, updateOwnDogWalkerListing } from '@/services/dogWalkers'
import { upsertOwnWalkerPresence } from '@/services/dogWalkerPresence'
import type { DogWalkerListing } from '@/types'

export default function WalkerDashboardPage() {
  const { currentUser } = useData()
  const { toast } = useToast()
  const [listing, setListing] = useState<DogWalkerListing | null>(null)
  const [loading, setLoading] = useState(true)
  const [liveWalk, setLiveWalk] = useState(false)

  useEffect(() => {
    if (!canOperateAsWalker(currentUser)) return
    let cancelled = false
    loadOwnDogWalkerListing(currentUser.id)
      .then((row) => {
        if (!cancelled) setListing(row)
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar o perfil de dog walker',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          variant: 'destructive',
        })
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [currentUser, toast])

  if (!canOperateAsWalker(currentUser)) {
    return <Navigate to="/seja-dog-walker" replace />
  }

  const toggleStatus = async () => {
    if (!listing) return
    const nextStatus = listing.listingStatus === 'active' ? 'paused' : 'active'
    try {
      await updateOwnDogWalkerListing(currentUser.id, { listingStatus: nextStatus })
      if (nextStatus === 'paused') {
        await upsertOwnWalkerPresence(0, 0, false).catch(() => undefined)
      }
      setListing({ ...listing, listingStatus: nextStatus })
      toast({
        title: nextStatus === 'active' ? 'Perfil publicado' : 'Perfil pausado',
      })
    } catch (error) {
      toast({
        title: 'Não foi possível atualizar o perfil',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:py-16">
      <PageMeta
        title="Área do dog walker — Zelkin Pet"
        description="Acompanhe seu cadastro de dog walker e a publicação no diretório."
      />
      <h1 className="text-3xl text-[#35124A]">Área do dog walker</h1>
      <p className="leading-relaxed text-[#66547A]">
        Seu cadastro é gratuito. Quando o perfil estiver publicado, tutores podem acionar você pelo
        diretório.
      </p>
      {loading ? <p className="text-[#66547A]">Carregando...</p> : null}
      {listing ? (
        <WalkerIncomingRequests walkerId={currentUser.id} onLiveWalkChange={setLiveWalk} />
      ) : null}
      {listing ? (
        <WalkerAvailabilityPanel
          userId={currentUser.id}
          listingActive={listing.listingStatus === 'active'}
          liveWalk={liveWalk}
        />
      ) : null}
      {listing ? (
        <div className="space-y-3 rounded-3xl border border-[#E3D6EC] bg-white p-6">
          <p className="font-semibold text-[#35124A]">{listing.displayName}</p>
          <WalkerRatingBadge walker={listing} />
          <p className="text-sm text-[#66547A]">
            {listing.city}/{listing.state} · {describeWalkerAvailability(listing.availableWeekdays, listing.availableWeekends)}
          </p>
          <p className="text-sm text-[#66547A]">
            Status no diretório: {listing.listingStatus === 'active' ? 'Publicado' : 'Pausado'}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => void toggleStatus()}
              className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]"
            >
              {listing.listingStatus === 'active' ? 'Pausar publicação' : 'Publicar novamente'}
            </Button>
            <Button asChild variant="outline">
              <Link to="/perfil#perfil-dog-walker">Editar dados</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`/dog-walkers/${listing.userId}`}>Ver perfil público</Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
