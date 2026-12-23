import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useData } from '@/context/DataContext'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'
import { ListingCard } from '@/components/ListingCard'
import { IndexEmptyState } from '@/components/home/IndexEmptyState'
import { IndexFilters } from '@/components/home/IndexFilters'
import { IndexHero } from '@/components/home/IndexHero'
import { IndexHowItWorks } from '@/components/home/IndexHowItWorks'
import { searchListings } from '@/services/listings'
import { createDefaultPetCounts } from '@/lib/petSpecies'

export default function Index() {
  const { listings, bookings, busyRanges, searchFilters, setSearchFilters } = useData()
  const location = useLocation()
  const [selectedType, setSelectedType] = useState<string>('all')

  useEffect(() => {
    if (location.hash !== '#como-funciona') return
    document.getElementById('como-funciona')?.scrollIntoView({ behavior: 'smooth' })
  }, [location.hash])

  const filteredListings = searchListings({
    listings,
    bookings,
    busyRanges,
    location: searchFilters.location,
    checkIn: searchFilters.checkIn,
    checkOut: searchFilters.checkOut,
    petCounts: searchFilters.petCounts,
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
      petCounts: createDefaultPetCounts(),
      selectedCategory: '',
    })
    setSelectedType('all')
  }

  const hasActiveFilters = Boolean(
    searchFilters.location || searchFilters.selectedCategory || selectedType !== 'all',
  )

  return (
    <div className="flex flex-col min-h-screen">
      <PageMeta title={PAGE_META.home.title} description={PAGE_META.home.description} />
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
              {filteredListings.length === 1 ? 'espaço encontrado' : 'espaços encontrados'}
            </p>
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <IndexEmptyState
            marketplaceEmpty={listings.length === 0}
            onClearFilters={clearFilters}
          />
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
