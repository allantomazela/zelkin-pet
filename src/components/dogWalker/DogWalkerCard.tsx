import { Link } from 'react-router-dom'
import { Footprints, MapPin, Phone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatBrazilPhone } from '@/lib/brazilPhone'
import { describeWalkerAvailability, getDogWalkerPhoneHref, getDogWalkerWhatsAppHref } from '@/lib/dogWalker'
import { WalkerRatingBadge } from '@/components/dogWalker/WalkerRatingBadge'
import type { DogWalkerListing } from '@/types'

interface DogWalkerCardProps {
  walker: DogWalkerListing
}

export function DogWalkerCard({ walker }: DogWalkerCardProps) {
  const whatsappHref = getDogWalkerWhatsAppHref(walker.whatsapp, walker.phone)
  const phoneHref = getDogWalkerPhoneHref(walker.phone)

  return (
    <article className="flex h-full flex-col rounded-3xl border border-[#E3D6EC] bg-white p-5 card-shadow">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#35124A]">{walker.displayName}</h2>
          <p className="text-sm text-[#66547A]">Dog walker verificado</p>
          <WalkerRatingBadge walker={walker} />
        </div>
        <Footprints className="h-5 w-5 shrink-0 text-[#FF6F59]" />
      </div>
      <p className="mb-3 flex items-center gap-1 text-xs text-[#66547A]">
        <MapPin className="h-3.5 w-3.5 text-[#FF6F59]" />
        {[walker.neighborhood, walker.city].filter(Boolean).join(', ')} - {walker.state}
      </p>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {walker.acceptedSizes.map((size) => (
          <Badge key={size} className="bg-[#EBDDFA] text-[#35124A] hover:bg-[#EBDDFA]">
            {size}
          </Badge>
        ))}
        {walker.offersPickup ? <Badge variant="outline">Busca em casa</Badge> : null}
      </div>
      <p className="mb-3 text-xs text-[#66547A]">
        Até {walker.maxDogs} {walker.maxDogs === 1 ? 'cão' : 'cães'} · {walker.durationMinutes} min ·{' '}
        {describeWalkerAvailability(walker.availableWeekdays, walker.availableWeekends)}
      </p>
      <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-[#66547A]">{walker.bio}</p>
      <div className="mt-auto flex flex-wrap gap-2">
        {whatsappHref ? (
          <Button asChild className="bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42]">
            <a href={whatsappHref} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </Button>
        ) : null}
        {phoneHref ? (
          <Button asChild variant="outline">
            <a href={phoneHref}>
              <Phone className="mr-1 h-4 w-4" />
              {formatBrazilPhone(walker.phone)}
            </a>
          </Button>
        ) : null}
        <Button asChild variant="ghost">
          <Link to={`/dog-walkers/${walker.userId}`}>Ver perfil</Link>
        </Button>
      </div>
    </article>
  )
}
