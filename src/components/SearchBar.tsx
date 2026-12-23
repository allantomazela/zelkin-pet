import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { defaultCheckInIso, defaultCheckOutIso } from '@/lib/dates'
import { CurrentLocationPrompt } from '@/components/search/CurrentLocationPrompt'
import { DateRangeField } from '@/components/search/DateRangeField'
import { LocationSearchField } from '@/components/search/LocationSearchField'
import { PetCountField } from '@/components/search/PetCountField'
import { useExploreLocation } from '@/hooks/useExploreLocation'
import { normalizePetCounts } from '@/lib/petSpecies'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'

export function SearchBar() {
  const { searchFilters, setSearchFilters } = useData()
  const { toast } = useToast()
  const { showPrompt, isDetecting, detectAndApply, acceptPrompt, dismissPrompt } = useExploreLocation()

  const [locationInput, setLocationInput] = useState(searchFilters.location)
  const [checkIn, setCheckIn] = useState(searchFilters.checkIn || defaultCheckInIso())
  const [checkOut, setCheckOut] = useState(searchFilters.checkOut || defaultCheckOutIso())
  const [petCounts, setPetCounts] = useState(normalizePetCounts(searchFilters.petCounts))

  useEffect(() => {
    setLocationInput(searchFilters.location)
  }, [searchFilters.location])

  const applySelectedLocation = (nextLocation: string) => {
    setLocationInput(nextLocation)
    setSearchFilters((prev) => ({ ...prev, location: nextLocation }))
  }

  const handleSearch = () => {
    if (checkIn && !checkOut) {
      toast({ title: 'Escolha também a data de saída' })
      return
    }

    setSearchFilters((prev) => ({
      ...prev,
      location: locationInput,
      checkIn,
      checkOut,
      petCounts,
    }))

    const feedElement = document.getElementById('explore-feed')
    if (feedElement) {
      feedElement.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div>
      <div className="w-full max-w-5xl mx-auto bg-white rounded-[2rem] p-2 md:p-2.5 shadow-[0_12px_40px_rgba(53,18,74,0.12)] border border-white/80">
        <div className="grid min-w-0 grid-cols-1 items-center gap-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.2fr_1fr_auto]">
          <LocationSearchField
            value={locationInput}
            onChange={setLocationInput}
            onSelect={applySelectedLocation}
            onUseCurrentLocation={() => {
              void detectAndApply()
            }}
            isDetectingLocation={isDetecting}
          />

          <DateRangeField
            checkIn={checkIn}
            checkOut={checkOut}
            onChange={(nextCheckIn, nextCheckOut) => {
              setCheckIn(nextCheckIn)
              setCheckOut(nextCheckOut)
            }}
          />

          <PetCountField petCounts={petCounts} onChange={setPetCounts} />

          <div className="flex justify-end p-1">
            <Button
              type="button"
              onClick={handleSearch}
              aria-label="Buscar acomodações"
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#FF6F59] text-[#35124A] shadow-md shadow-[#FF6F59]/30 btn-hover-effect hover:bg-[#F75A42] lg:h-14 lg:w-14 lg:rounded-full"
            >
              <Search className="w-5 h-5 text-[#35124A]" />
              <span className="ml-2 font-bold text-base lg:hidden">Buscar Acomodações</span>
            </Button>
          </div>
        </div>
      </div>

      {showPrompt && (
        <CurrentLocationPrompt
          isDetecting={isDetecting}
          onAccept={acceptPrompt}
          onDismiss={dismissPrompt}
        />
      )}
    </div>
  )
}
