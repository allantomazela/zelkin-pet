import { Link } from 'react-router-dom'
import { Power } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Listing } from '@/types'

interface HostListingsGridProps {
  listings: Listing[]
  onToggleStatus: (listingId: string) => void
}

export function HostListingsGrid({ listings, onToggleStatus }: HostListingsGridProps) {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 card-shadow space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">Meus Anúncios Cadastrados</h2>
          <p className="text-xs text-gray-500">
            Ative, pause ou configure as regras e fotos dos seus espaços pet-friendly.
          </p>
        </div>
      </div>

      {listings.length === 0 ? (
        <p className="text-sm text-gray-500">
          Você ainda não publicou nenhum anúncio. Use o botão Novo Anúncio para começar.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {listings.map((listing) => (
            <div
              key={listing.id}
              className="border border-gray-200 rounded-3xl overflow-hidden bg-white flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/9] bg-gray-100">
                  <img
                    src={listing.photos[0] || '/brand/logo/simbolo-colorido.svg'}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge
                      className={`${
                        listing.status === 'active'
                          ? 'bg-[#EBDDFA] text-[#35124A]'
                          : 'bg-gray-200 text-gray-700'
                      } font-bold text-xs`}
                    >
                      {listing.status === 'active' ? '● Ativo' : '⏸ Pausado'}
                    </Badge>
                    {listing.isInstantBook && (
                      <Badge className="bg-[#FEF3C7] text-[#B45309] font-bold text-xs">
                        Instantânea
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="p-5">
                  <span className="text-[11px] font-semibold text-[#35124A] uppercase">
                    {listing.spaceType}
                  </span>
                  <h3 className="font-bold text-base text-gray-900 line-clamp-1 mt-0.5">
                    {listing.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {listing.address.neighborhood}, {listing.address.city}
                  </p>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 text-xs">
                    <div>
                      <span className="font-bold text-sm text-gray-900">
                        R$ {listing.pricePerNight}
                      </span>{' '}
                      / diária
                    </div>
                    <div className="text-gray-500">Limpeza: R$ {listing.cleaningFee}</div>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 flex items-center justify-between gap-2 border-t border-gray-100 mt-2">
                <Link to={`/listings/${listing.id}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full rounded-xl text-xs font-bold">
                    Visualizar Anúncio
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToggleStatus(listing.id)}
                  className={`rounded-xl text-xs font-bold ${
                    listing.status === 'active'
                      ? 'text-amber-700 hover:bg-amber-50'
                      : 'text-[#35124A] hover:bg-[#EBDDFA]'
                  }`}
                >
                  <Power className="w-3.5 h-3.5 mr-1" />
                  {listing.status === 'active' ? 'Pausar' : 'Ativar'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
