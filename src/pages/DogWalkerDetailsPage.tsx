import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, Phone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageMeta } from '@/components/seo/PageMeta'
import { formatBrazilPhone } from '@/lib/brazilPhone'
import {
  describeWalkerAvailability,
  getDogWalkerPhoneHref,
  getDogWalkerWhatsAppHref,
} from '@/lib/dogWalker'
import { WalkerReviewsList } from '@/components/dogWalker/WalkerReviewsList'
import { findDogWalkerById } from '@/services/dogWalkers'
import { listWalkerReviews, type DogWalkerReview } from '@/services/dogWalkerReviews'
import type { DogWalkerListing } from '@/types'

export default function DogWalkerDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const [item, setItem] = useState<DogWalkerListing | null>(null)
  const [reviews, setReviews] = useState<DogWalkerReview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    let cancelled = false
    Promise.all([findDogWalkerById(id), listWalkerReviews(id)])
      .then(([row, reviewRows]) => {
        if (!cancelled) {
          setItem(row)
          setReviews(reviewRows)
        }
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Não foi possível abrir o perfil.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Carregando dog walker...</p>
  }

  if (error || !item || item.listingStatus !== 'active') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="mb-2 text-2xl text-[#35124A]">Dog walker não encontrado</h1>
        <p className="mb-6 text-sm text-[#66547A]">{error || 'Este perfil não está publicado.'}</p>
        <Link to="/dog-walkers" className="text-sm font-bold text-[#5E2B7E]">
          Voltar ao diretório
        </Link>
      </div>
    )
  }

  const whatsappHref = getDogWalkerWhatsAppHref(item.whatsapp, item.phone)
  const phoneHref = getDogWalkerPhoneHref(item.phone)

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:py-16">
      <PageMeta
        title={`${item.displayName} — Dog walker Zelkin Pet`}
        description={`${item.displayName}, dog walker verificado em ${item.city}.`}
      />
      <Link to="/dog-walkers" className="text-sm font-semibold text-[#5E2B7E]">
        Voltar ao diretório
      </Link>
      <div className="space-y-3 rounded-3xl border border-[#E3D6EC] bg-white p-6 card-shadow">
        <h1 className="text-3xl text-[#35124A]">{item.displayName}</h1>
        <p className="text-sm font-semibold text-[#5E2B7E]">Identidade validada pela Zelkin Pet</p>
        <p className="flex items-center gap-1 text-sm text-[#66547A]">
          <MapPin className="h-4 w-4 text-[#FF6F59]" />
          {[item.neighborhood, item.city].filter(Boolean).join(', ')} - {item.state}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {item.acceptedSizes.map((size) => (
            <Badge key={size} className="bg-[#EBDDFA] text-[#35124A]">
              {size}
            </Badge>
          ))}
          {item.offersPickup ? <Badge variant="outline">Busca em casa</Badge> : null}
        </div>
        <p className="text-sm text-[#66547A]">
          Até {item.maxDogs} {item.maxDogs === 1 ? 'cão' : 'cães'} · {item.durationMinutes} min ·{' '}
          {describeWalkerAvailability(item.availableWeekdays, item.availableWeekends)}
        </p>
        <p className="leading-relaxed text-[#66547A]">{item.bio}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          {whatsappHref ? (
            <Button asChild className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]">
              <a href={whatsappHref} target="_blank" rel="noreferrer">
                Acionar no WhatsApp
              </a>
            </Button>
          ) : null}
          {phoneHref ? (
            <Button asChild variant="outline">
              <a href={phoneHref}>
                <Phone className="mr-1 h-4 w-4" />
                {formatBrazilPhone(item.phone)}
              </a>
            </Button>
          ) : null}
        </div>
      </div>
      <WalkerReviewsList walker={item} reviews={reviews} />
    </div>
  )
}
