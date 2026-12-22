import { useState } from 'react'
import { FilterX } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { ListingCard } from '@/components/ListingCard'
import { IndexFilters } from '@/components/home/IndexFilters'
import { IndexHero } from '@/components/home/IndexHero'
import { IndexHowItWorks } from '@/components/home/IndexHowItWorks'
import { searchListings } from '@/services/listings'
import { Button } from '@/components/ui/button'

export default function Index() {
  const { listings, bookings, busyRanges, searchFilters, setSearchFilters } = useData()
  const [selectedType, setSelectedType] = useState<string>('all')

  const filteredListings = searchListings({
    listings,
    bookings,
    busyRanges,
    location: searchFilters.location,
    checkIn: searchFilters.checkIn,
    checkOut: searchFilters.checkOut,
    dogsCount: searchFilters.dogsCount,
    catsCount: searchFilters.catsCount,
    selectedCategory: searchFilters.selectedCategory,
    spaceType: selectedType,
  })

  const handleSelectCategory = (categoryId: string) => {
    setSearchFilters((prev) => ({
      ...prev,
      selectedCategory: prev.selectedCategory === categoryId ? '' : categoryId,
    }))
  }

  const clearFilters = () => {
    setSearchFilters({
      location: '',
      checkIn: '',
      checkOut: '',
      dogsCount: 1,
      catsCount: 0,
      selectedCategory: '',
    })
    setSelectedType('all')
  }

  const hasActiveFilters = Boolean(
    searchFilters.location || searchFilters.selectedCategory || selectedType !== 'all',
  )

  return (
    <div className="flex flex-col min-h-screen">
      <IndexHero />
      <IndexFilters
        selectedCategory={searchFilters.selectedCategory}
        selectedType={selectedType}
        hasActiveFilters={hasActiveFilters}
        onSelectCategory={handleSelectCategory}
        onSelectType={setSelectedType}
        onClearFilters={clearFilters}
      />

      <section id="explore-feed" className="py-12 max-w-[1200px] mx-auto px-4 w-full flex-1">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-[#35124A] tracking-tight">
              Acomodações em Destaque
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              {filteredListings.length}{' '}
              {filteredListings.length === 1 ? 'espaço encontrado' : 'espaços encontrados'} com
              anfitriões certificados
            </p>
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 card-shadow max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-[#EBDDFA] text-[#35124A] flex items-center justify-center mx-auto mb-4">
              <FilterX className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Nenhuma acomodação encontrada</h3>
            <p className="text-sm text-gray-500 mb-6">
              Tente remover ou alterar seus filtros de localização ou categoria para ver mais opções.
            </p>
            <Button
              onClick={clearFilters}
              className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl"
            >
              Ver Todas as Acomodações
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing, index) => (
              <div
                key={listing.id}
                className="animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>
        )}
      </section>

      <IndexHowItWorks />
    </div>
  )
}
