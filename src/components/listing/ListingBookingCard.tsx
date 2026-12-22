import { ShieldCheck, Star, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import type { Listing } from '@/types'

interface ListingBookingCardProps {
  listing: Listing
  checkIn: string
  checkOut: string
  petsCount: number
  nights: number
  baseCost: number
  extraPetFee: number
  serviceFee: number
  totalCost: number
  hasEligiblePet: boolean
  onCheckInChange: (value: string) => void
  onCheckOutChange: (value: string) => void
  onPetsCountChange: (value: number) => void
  onBook: () => void
}

export function ListingBookingCard({
  listing,
  checkIn,
  checkOut,
  petsCount,
  nights,
  baseCost,
  extraPetFee,
  serviceFee,
  totalCost,
  hasEligiblePet,
  onCheckInChange,
  onCheckOutChange,
  onPetsCountChange,
  onBook,
}: ListingBookingCardProps) {
  return (
    <div className="lg:col-span-4">
      <div className="sticky top-28 bg-white rounded-3xl p-6 border border-gray-200 shadow-xl space-y-6">
        <div className="flex items-baseline justify-between border-b border-gray-100 pb-4">
          <div>
            <span className="text-2xl font-extrabold text-gray-900">R$ {listing.pricePerNight}</span>
            <span className="text-xs text-gray-500"> / diária</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <Star className="w-3.5 h-3.5 fill-[#EAB308] text-[#EAB308]" />
            <span className="font-bold text-gray-800">{listing.rating.toFixed(2)}</span>
            <span className="text-gray-400">({listing.reviewsCount})</span>
          </div>
        </div>

        <div className="border border-gray-200 rounded-2xl overflow-hidden text-xs">
          <div className="grid grid-cols-2 divide-x divide-gray-200">
            <div className="p-3 bg-gray-50/50">
              <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">
                CHECK-IN
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(event) => onCheckInChange(event.target.value)}
                className="w-full bg-transparent font-semibold text-gray-800 focus:outline-none"
              />
            </div>
            <div className="p-3 bg-gray-50/50">
              <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">
                CHECK-OUT
              </label>
              <input
                type="date"
                value={checkOut}
                onChange={(event) => onCheckOutChange(event.target.value)}
                className="w-full bg-transparent font-semibold text-gray-800 focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3 border-t border-gray-200 flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-bold uppercase text-gray-400">PETS</span>
              <span className="font-bold text-gray-800">
                {petsCount} {petsCount === 1 ? 'Pet' : 'Pets'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={petsCount <= 1}
                onClick={() => onPetsCountChange(Math.max(1, petsCount - 1))}
                className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-xs font-bold disabled:opacity-30"
              >
                -
              </button>
              <span className="w-4 text-center font-bold text-xs">{petsCount}</span>
              <button
                type="button"
                disabled={petsCount >= listing.rules.maxPets}
                onClick={() => onPetsCountChange(petsCount + 1)}
                className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-xs font-bold disabled:opacity-30"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 text-xs text-gray-600 border-b border-gray-100 pb-4">
          <div className="flex justify-between">
            <span>
              R$ {listing.pricePerNight} × {nights} {nights === 1 ? 'noite' : 'noites'}
            </span>
            <span className="font-semibold text-gray-800">R$ {baseCost.toFixed(2)}</span>
          </div>
          {petsCount > 1 && (
            <div className="flex justify-between">
              <span>Taxa adicional ({petsCount - 1} pet extra)</span>
              <span className="font-semibold text-gray-800">R$ {extraPetFee.toFixed(2)}</span>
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
          <div className="flex justify-between text-amber-700 bg-amber-50 p-2 rounded-xl border border-amber-200/60">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Depósito caução (bloqueio temporário)
            </span>
            <span className="font-bold">R$ {listing.securityDeposit.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-bold text-gray-900 block">Total da estadia</span>
            <span className="text-[11px] text-gray-400">
              Caução de R$ {listing.securityDeposit.toFixed(2)} cobrada à parte
            </span>
          </div>
          <span className="text-2xl font-extrabold text-[#35124A]">R$ {totalCost.toFixed(2)}</span>
        </div>

        {listing.isInstantBook ? (
          hasEligiblePet ? (
            <Button
              onClick={onBook}
              className="w-full bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-extrabold py-6 rounded-2xl shadow-lg shadow-[#FF6F59]/30 btn-hover-effect flex items-center justify-center gap-2"
            >
              <Zap className="w-5 h-5 fill-[#35124A]" />
              Reservar Agora (Instantânea)
            </Button>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="w-full">
                    <Button
                      disabled
                      className="w-full bg-gray-200 text-gray-500 font-bold py-6 rounded-2xl cursor-not-allowed"
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Reserva Instantânea Indisponível
                    </Button>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs text-xs p-3 bg-gray-900 text-white rounded-xl">
                  Para usar a Reserva Instantânea, seu pet precisa ter carteira de vacinas em dia e
                  avaliação mínima de 5 estrelas. Você pode cadastrar um pet ou enviar solicitação
                  sob consulta.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )
        ) : (
          <Button
            onClick={onBook}
            className="w-full bg-[#35124A] hover:bg-[#5E2B7E] text-white font-extrabold py-6 rounded-2xl shadow-lg btn-hover-effect"
          >
            Solicitar Reserva (Resposta em 24h)
          </Button>
        )}

        <p className="text-[11px] text-center text-gray-400">
          Você ainda não será cobrado nesta etapa.
        </p>
      </div>
    </div>
  )
}
