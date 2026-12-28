import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { PageMeta } from '@/components/seo/PageMeta'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { canOperateAsVet } from '@/lib/registrationAccess'
import { loadOwnVeterinarianListing, updateOwnVeterinarianListing } from '@/services/veterinarians'
import type { VeterinarianListing } from '@/types'

export default function VetDashboardPage() {
  const { currentUser } = useData()
  const { toast } = useToast()
  const [listing, setListing] = useState<VeterinarianListing | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!canOperateAsVet(currentUser)) return
    let cancelled = false
    loadOwnVeterinarianListing(currentUser.id)
      .then((row) => {
        if (!cancelled) setListing(row)
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar o perfil profissional',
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

  if (!canOperateAsVet(currentUser)) {
    return <Navigate to="/seja-veterinario" replace />
  }

  const toggleStatus = async () => {
    if (!listing) return
    const nextStatus = listing.listingStatus === 'active' ? 'paused' : 'active'
    try {
      await updateOwnVeterinarianListing(currentUser.id, { listingStatus: nextStatus })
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
        title="Área do veterinário — Zelkin Pet"
        description="Acompanhe seu cadastro profissional gratuito e a publicação no diretório."
      />
      <h1 className="text-3xl text-[#35124A]">Área do veterinário</h1>
      <p className="leading-relaxed text-[#66547A]">
        Seu cadastro é gratuito. Quando o perfil estiver publicado, tutores e anfitriões podem
        acionar você pelo diretório.
      </p>
      {loading ? <p className="text-[#66547A]">Carregando...</p> : null}
      {listing ? (
        <div className="space-y-3 rounded-3xl border border-[#E3D6EC] bg-white p-6">
          <p className="font-semibold text-[#35124A]">{listing.displayName}</p>
          <p className="text-sm text-[#66547A]">
            CRMV {listing.crmvNumber}/{listing.crmvState} · {listing.city}/{listing.state}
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
              <Link to="/perfil#perfil-veterinario">Editar dados</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to={`/veterinarios/${listing.userId}`}>Ver perfil público</Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
