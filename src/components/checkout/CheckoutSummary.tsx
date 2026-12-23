import { ShieldCheck } from 'lucide-react'
import type { Listing, Pet } from '@/types'

interface CheckoutSummaryProps {
  listing: Listing
  checkIn: string
  checkOut: string
  nights: number
  petsCount: number
  selectedPets: Pet[]
  baseCost: number
  petExtraFee: number
  serviceFee: number
  stayTotal: number
}

export function CheckoutSummary({
  listing,
  checkIn,
  checkOut,
  nights,
  petsCount,
  selectedPets,
  baseCost,
  petExtraFee,
  serviceFee,
  stayTotal,
}: CheckoutSummaryProps) {
  return (
    <div className="lg:col-span-5">
      <div className="sticky top-28 bg-white rounded-3xl p-6 border border-gray-100 card-shadow space-y-6">
        <div className="flex items-center gap-4 border-b border-gray-100 pb-5">
          <img
            src={listing.photos[0]}
            alt={listing.title}
            className="w-20 h-20 rounded-2xl object-cover flex-shrink-0"
          />
          <div>
            <span className="text-[11px] font-semibold text-[#35124A] uppercase">
              {listing.spaceType}
            </span>
            <h3 className="font-bold text-sm text-gray-900 line-clamp-2">{listing.title}</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {listing.address.neighborhood}, {listing.address.city}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs border-b border-gray-100 pb-5">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-500">Datas da Hospedagem:</span>
            <span className="font-bold text-gray-900">
              {checkIn} até {checkOut} ({nights} {nights === 1 ? 'noite' : 'noites'})
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-500">Quantidade de Pets:</span>
            <span className="font-bold text-gray-900">
              {petsCount} {petsCount === 1 ? 'pet' : 'pets'}
            </span>
          </div>
          {selectedPets.length > 0 && (
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-500">
                {selectedPets.length === 1 ? 'Pet selecionado:' : 'Pets selecionados:'}
              </span>
              <span className="font-bold text-[#35124A]">
                {selectedPets.map((pet) => pet.name).join(', ')}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2.5 text-xs text-gray-600 border-b border-gray-100 pb-5">
          <div className="flex justify-between">
            <span>
              R$ {listing.pricePerNight} × {nights} noites
            </span>
            <span className="font-semibold text-gray-800">R$ {baseCost.toFixed(2)}</span>
          </div>
          {petsCount > 1 && (
            <div className="flex justify-between">
              <span>Taxa adicional ({petsCount - 1} pet extra)</span>
              <span className="font-semibold text-gray-800">R$ {petExtraFee.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Taxa de limpeza pet</span>
            <span className="font-semibold text-gray-800">R$ {listing.cleaningFee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Taxa de serviço da plataforma ({listing.serviceFeePercent}%)</span>
            <span className="font-semibold text-gray-800">R$ {serviceFee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
            <span className="flex items-center gap-1 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> Depósito caução reembolsável
            </span>
            <span className="font-bold">R$ {listing.securityDeposit.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-base font-extrabold text-gray-900 block">Total da estadia</span>
            <span className="text-[11px] text-gray-400">
              Caução de R$ {listing.securityDeposit.toFixed(2)} à parte. O pagamento online ainda não está disponível.
            </span>
          </div>
          <span className="text-2xl font-extrabold text-[#35124A]">R$ {stayTotal.toFixed(2)}</span>
        </div>

        <div className="p-3 bg-[#EBDDFA] rounded-2xl border border-[#E3D6EC] flex items-center gap-2 text-[11px] text-[#35124A]">
          <ShieldCheck className="w-4 h-4 flex-shrink-0" />
          <span>
            <strong>Garantia Veterinária Zelkin Pet:</strong> Atendimento emergencial coberto durante
            todo o período da estadia.
          </span>
        </div>
      </div>
    </div>
  )
}
