import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Award, ChevronLeft, MapPin, Zap } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { defaultCheckInIso, defaultCheckOutIso, nightsBetween } from '@/lib/dates'
import { calculatePriceBreakdown } from '@/lib/pricing'
import { findListingById } from '@/services/listings'
import { totalPetCount } from '@/lib/petSpecies'
import { Badge } from '@/components/ui/badge'
import { ListingBookingCard } from '@/components/listing/ListingBookingCard'
import { ListingDetailsSections } from '@/components/listing/ListingDetailsSections'
import { ListingGallery } from '@/components/listing/ListingGallery'
import { ListingHostModal } from '@/components/listing/ListingHostModal'
import { NearbyVeterinarians } from '@/components/veterinarian/NearbyVeterinarians'
import { ListingRating } from '@/components/listing/ListingRating'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'

export default function ListingDetails() {
  const { id } = useParams<{ id: string }>()
  const { listings, users, pets, currentUser, searchFilters } = useData()
  const navigate = useNavigate()

  const listing = findListingById(listings, id)
  const host = listing ? users.find((user) => user.id === listing.hostId) : undefined

  const [activePhotoIndex, setActivePhotoIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [hostModalOpen, setHostModalOpen] = useState(false)
  const [checkIn, setCheckIn] = useState(searchFilters.checkIn || defaultCheckInIso())
  const [checkOut, setCheckOut] = useState(searchFilters.checkOut || defaultCheckOutIso())
  const [petsCount, setPetsCount] = useState(Math.max(1, totalPetCount(searchFilters.petCounts)))

  if (!listing || !host) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <PageMeta
          title={PAGE_META.listingFallback.title}
          description={PAGE_META.listingFallback.description}
        />
        <h1 className="text-2xl text-[#35124A] mb-2">Anúncio não encontrado</h1>
        <p className="text-sm text-[#66547A] mb-6">Este espaço não existe ou foi removido.</p>
        <Link to="/" className="text-sm font-bold text-[#5E2B7E] hover:underline">
          Voltar para Explorar
        </Link>
      </div>
    )
  }

  const nights = nightsBetween(checkIn, checkOut)
  const price = calculatePriceBreakdown({
    pricePerNight: listing.pricePerNight,
    nights,
    petsCount,
    cleaningFee: listing.cleaningFee,
    serviceFeePercent: listing.serviceFeePercent,
    securityDeposit: listing.securityDeposit,
  })

  const userPets = pets.filter((pet) => pet.ownerId === currentUser.id)
  const hasEligiblePet = userPets.some((pet) => pet.isVaccinated && (pet.rating || 5) >= 4.9)

  const handleBookClick = () => {
    navigate(
      `/checkout/${listing.id}?checkIn=${checkIn}&checkOut=${checkOut}&petsCount=${petsCount}&nights=${nights}`,
    )
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8">
      <PageMeta
        title={`${listing.title} — Zelkin Pet`}
        description={
          listing.description.trim() ||
          `${listing.title} em ${listing.address.city}, ${listing.address.state}.`
        }
      />
      <div className="mb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#35124A] hover:underline"
        >
          <ChevronLeft className="w-4 h-4" />
          Voltar para Explorar
        </Link>
      </div>

      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {host.isSuperHost ? (
            <Badge className="bg-[#FEF3C7] text-[#B45309] font-bold text-xs flex items-center gap-1 border border-[#FDE68A]">
              <Award className="w-3.5 h-3.5 fill-[#B45309]" />
              Super Host
            </Badge>
          ) : null}
          {listing.isInstantBook && (
            <Badge className="bg-[#EBDDFA] text-[#35124A] font-bold text-xs flex items-center gap-1 border border-[#E3D6EC]">
              <Zap className="w-3 h-3 fill-[#35124A]" />
              Reserva Instantânea
            </Badge>
          )}
          <span className="text-xs bg-gray-100 text-gray-700 font-semibold px-2.5 py-0.5 rounded-full">
            {listing.spaceType}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#35124A] tracking-tight">
          {listing.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-600 mt-2">
          <ListingRating rating={listing.rating} reviewsCount={listing.reviewsCount} />
          <span>•</span>
          <div className="flex items-center gap-1 font-medium">
            <MapPin className="w-4 h-4 text-[#FF6F59]" />
            <span>
              {[listing.address.street, listing.address.neighborhood, listing.address.city]
                .filter(Boolean)
                .join(', ')}{' '}
              - {listing.address.state}
            </span>
          </div>
        </div>
      </div>

      <ListingGallery
        title={listing.title}
        photos={listing.photos}
        activePhotoIndex={activePhotoIndex}
        lightboxOpen={lightboxOpen}
        onPhotoChange={setActivePhotoIndex}
        onLightboxChange={setLightboxOpen}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <ListingDetailsSections
          listing={listing}
          host={host}
          onOpenHostProfile={() => setHostModalOpen(true)}
        />
        <ListingBookingCard
          listing={listing}
          checkIn={checkIn}
          checkOut={checkOut}
          petsCount={petsCount}
          nights={nights}
          baseCost={price.baseTotal}
          extraPetFee={price.petExtraFee}
          totalCost={price.stayTotal}
          hasEligiblePet={hasEligiblePet}
          onDatesChange={(nextCheckIn, nextCheckOut) => {
            setCheckIn(nextCheckIn)
            setCheckOut(nextCheckOut)
          }}
          onPetsCountChange={setPetsCount}
          onBook={handleBookClick}
        />
      </div>

      <NearbyVeterinarians city={listing.address.city} state={listing.address.state} />

      <ListingHostModal host={host} open={hostModalOpen} onOpenChange={setHostModalOpen} />
    </div>
  )
}
