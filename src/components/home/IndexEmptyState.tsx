import { Link } from 'react-router-dom'
import { FilterX, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface IndexEmptyStateProps {
  marketplaceEmpty: boolean
  onClearFilters: () => void
}

export function IndexEmptyState({ marketplaceEmpty, onClearFilters }: IndexEmptyStateProps) {
  const Icon = marketplaceEmpty ? Home : FilterX

  return (
    <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 card-shadow max-w-lg mx-auto">
      <div className="w-16 h-16 rounded-full bg-[#EBDDFA] text-[#35124A] flex items-center justify-center mx-auto mb-4">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-2">
        {marketplaceEmpty ? 'Ainda não há acomodações publicadas' : 'Nenhuma acomodação encontrada'}
      </h3>
      <p className="text-sm text-gray-500 mb-6">
        {marketplaceEmpty
          ? 'Os primeiros anfitriões ainda estão preparando seus espaços. Cadastre seu pet agora e volte em breve, ou anuncie o seu espaço.'
          : 'Tente remover ou alterar seus filtros de localização ou categoria para ver mais opções.'}
      </p>
      {marketplaceEmpty ? (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/pets/novo">
            <Button className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl">
              Cadastrar meu pet
            </Button>
          </Link>
          <Link to="/seja-anfitriao">
            <Button variant="outline" className="rounded-xl font-bold border-gray-200">
              Quero anunciar
            </Button>
          </Link>
        </div>
      ) : (
        <Button
          onClick={onClearFilters}
          className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl"
        >
          Ver Todas as Acomodações
        </Button>
      )}
    </div>
  )
}
