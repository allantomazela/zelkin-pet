import { CheckCircle, MapPin, ShieldCheck, XCircle } from 'lucide-react'
import { LISTING_AMENITY_ITEMS } from '@/components/listing/listingAmenities'
import { ListingHostCard } from '@/components/listing/ListingHostCard'
import { formatAcceptedSpecies } from '@/lib/petSpecies'
import type { Listing, User } from '@/types'

interface ListingDetailsSectionsProps {
  listing: Listing
  host: User
  onOpenHostProfile: () => void
}

export function ListingDetailsSections({
  listing,
  host,
  onOpenHostProfile,
}: ListingDetailsSectionsProps) {
  return (
    <div className="lg:col-span-8 space-y-10">
      <ListingHostCard host={host} onOpenProfile={onOpenHostProfile} />

      <div>
        <h2 className="text-xl font-extrabold text-gray-900 mb-3">Sobre esta acomodação</h2>
        <p className="text-sm sm:text-base text-[#66547A] leading-relaxed">{listing.description}</p>
      </div>

      <div className="pt-4 border-t border-gray-100">
        <h2 className="text-xl font-extrabold text-gray-900 mb-4">Comodidades Pet Oferecidas</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {LISTING_AMENITY_ITEMS.map((item) => {
            const Icon = item.icon
            const hasAmenity = listing.amenities.includes(item.name)
            return (
              <div
                key={item.name}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-colors ${
                  hasAmenity
                    ? 'bg-white border-gray-200 text-gray-800'
                    : 'bg-gray-50/60 border-dashed border-gray-200 text-gray-400 opacity-60'
                }`}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 ${hasAmenity ? 'text-[#FF6F59]' : 'text-gray-300'}`}
                />
                <span className="text-xs font-semibold">{item.label}</span>
              </div>
            )
          })}
        </div>
      </div>

      <ListingRulesSection listing={listing} />
      <ListingLocationSection listing={listing} />
      <ListingCancellationSection listing={listing} />
    </div>
  )
}

function ListingRulesSection({ listing }: { listing: Listing }) {
  return (
    <div className="pt-4 border-t border-gray-100">
      <h2 className="text-xl font-extrabold text-gray-900 mb-4">
        Regras e Condições de Aceitação de Pets
      </h2>
      <div className="bg-[#FAF5FC] rounded-3xl p-6 border border-gray-100 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <RuleRow label="Máximo de pets simultâneos:" value={`${listing.rules.maxPets} pets`} />
          <RuleRow
            label="Tipos de pet aceitos:"
            value={formatAcceptedSpecies(listing.rules.acceptedSpecies)}
          />
          <RuleRow label="Portes permitidos:" value={listing.rules.allowedSizes.join(', ')} />
          <RuleBoolean label="Aceita fêmeas no cio:" value={listing.rules.acceptsFemalesInHeat} />
          <RuleBoolean label="Aceita pets não castrados:" value={listing.rules.acceptsNonNeutered} />
          <RuleBoolean label="Aceita filhotes:" value={listing.rules.acceptsPuppies} />
          <RuleRow
            label="Altura mínima dos muros:"
            value={`${listing.rules.fenceHeightMeters}m`}
          />
        </div>

        <div className="p-3 bg-[#EBDDFA] rounded-xl border border-[#E3D6EC] flex items-center gap-2 text-xs text-[#35124A]">
          <ShieldCheck className="w-4 h-4 flex-shrink-0" />
          <span>
            <strong>Inspeção Botânica:</strong> Este espaço é livre de plantas tóxicas como
            Espada-de-São-Jorge, Comigo-Ninguém-Pode e Costela-de-Adão.
          </span>
        </div>
      </div>
    </div>
  )
}

function ListingLocationSection({ listing }: { listing: Listing }) {
  return (
    <div className="pt-4 border-t border-gray-100">
      <h2 className="text-xl font-extrabold text-gray-900 mb-2">Localização</h2>
      <p className="text-xs text-gray-500 mb-4">
        {listing.address.neighborhood}, {listing.address.city} - {listing.address.state} (O endereço
        exato é enviado após a confirmação da reserva).
      </p>
      <div className="aspect-[21/9] w-full rounded-3xl overflow-hidden bg-gray-100 border border-gray-200 relative flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(#FF6F59_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />
        <div className="relative z-10 flex flex-col items-center gap-2 bg-white/95 px-5 py-3 rounded-2xl shadow-md border border-gray-100">
          <div className="w-10 h-10 rounded-full bg-[#EBDDFA] text-[#35124A] flex items-center justify-center">
            <MapPin className="w-6 h-6 text-[#FF6F59]" />
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-gray-900">{listing.address.neighborhood}</p>
            <p className="text-[11px] text-gray-500">
              {listing.address.city}, {listing.address.state}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ListingCancellationSection({ listing }: { listing: Listing }) {
  return (
    <div className="pt-4 border-t border-gray-100">
      <h2 className="text-xl font-extrabold text-gray-900 mb-2">
        Política de Cancelamento: {listing.cancellationPolicy}
      </h2>
      <p className="text-xs text-gray-600 leading-relaxed bg-[#FAF5FC] p-4 rounded-2xl border border-gray-100">
        {listing.cancellationPolicy === 'Flexível' &&
          'Reembolso integral se cancelado até 24h antes do início do check-in. Cancelamentos posteriores reembolsam 50% das noites restantes.'}
        {listing.cancellationPolicy === 'Moderada' &&
          'Reembolso integral até 5 dias antes do check-in. Após esse período, reembolso de 50% do valor total.'}
        {listing.cancellationPolicy === 'Rigorosa' &&
          'Reembolso integral só até 14 dias antes do check-in. Não há reembolso para cancelamentos feitos com menos de 7 dias de antecedência.'}
      </p>
    </div>
  )
}

function RuleRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100">
      <span className="text-gray-500 font-medium">{label}</span>
      <span className="font-bold text-gray-900">{value}</span>
    </div>
  )
}

function RuleBoolean({ label, value }: { label: string; value: boolean }) {
  return (
    <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100">
      <span className="text-gray-500 font-medium">{label}</span>
      <span className="font-bold">
        {value ? (
          <span className="text-[#35124A] flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Sim
          </span>
        ) : (
          <span className="text-red-600 flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> Não
          </span>
        )}
      </span>
    </div>
  )
}
