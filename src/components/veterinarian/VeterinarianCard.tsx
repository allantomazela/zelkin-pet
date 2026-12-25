import { Link } from 'react-router-dom'
import { MapPin, Phone, Stethoscope } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatBrazilPhone } from '@/lib/brazilPhone'
import { getPetSpeciesLabel } from '@/lib/petSpecies'
import { getVeterinarianPhoneHref, getVeterinarianWhatsAppHref } from '@/lib/veterinarian'
import type { VeterinarianListing } from '@/types'

interface VeterinarianCardProps {
  veterinarian: VeterinarianListing
}

export function VeterinarianCard({ veterinarian }: VeterinarianCardProps) {
  const whatsappHref = getVeterinarianWhatsAppHref(veterinarian.whatsapp, veterinarian.phone)
  const phoneHref = getVeterinarianPhoneHref(veterinarian.phone)

  return (
    <article className="flex h-full flex-col rounded-3xl border border-[#E3D6EC] bg-white p-5 card-shadow">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#35124A]">{veterinarian.displayName}</h2>
          <p className="text-sm text-[#66547A]">{veterinarian.clinicName}</p>
        </div>
        <Stethoscope className="h-5 w-5 shrink-0 text-[#FF6F59]" />
      </div>
      <p className="mb-3 flex items-center gap-1 text-xs text-[#66547A]">
        <MapPin className="h-3.5 w-3.5 text-[#FF6F59]" />
        {[veterinarian.neighborhood, veterinarian.city].filter(Boolean).join(', ')} - {veterinarian.state}
      </p>
      <p className="mb-3 text-xs font-semibold text-[#5E2B7E]">
        CRMV {veterinarian.crmvNumber}/{veterinarian.crmvState}
      </p>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {veterinarian.offersEmergency ? (
          <Badge className="bg-[#FFF4F1] text-[#35124A] hover:bg-[#FFF4F1]">Emergência</Badge>
        ) : null}
        {veterinarian.offers24h ? (
          <Badge className="bg-[#EBDDFA] text-[#35124A] hover:bg-[#EBDDFA]">24h</Badge>
        ) : null}
        {veterinarian.homeVisits ? (
          <Badge variant="outline">Domicílio</Badge>
        ) : null}
      </div>
      <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-[#66547A]">{veterinarian.bio}</p>
      <p className="mb-4 text-xs text-[#66547A]">
        Atende: {veterinarian.acceptedSpecies.map(getPetSpeciesLabel).join(', ')}
      </p>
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
              {formatBrazilPhone(veterinarian.phone)}
            </a>
          </Button>
        ) : null}
        <Button asChild variant="ghost">
          <Link to={`/veterinarios/${veterinarian.userId}`}>Ver perfil</Link>
        </Button>
      </div>
    </article>
  )
}
