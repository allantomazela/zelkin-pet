import { useState } from 'react'
import { Search } from 'lucide-react'
import { useData } from '@/context/DataContext'
import { defaultCheckInIso, defaultCheckOutIso } from '@/lib/dates'
import { DateRangeField } from '@/components/search/DateRangeField'
import { LocationSearchField } from '@/components/search/LocationSearchField'
import { PetCountField } from '@/components/search/PetCountField'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'

export function SearchBar() {
  const { searchFilters, setSearchFilters } = useData()
  const { toast } = useToast()

  const [locationInput, setLocationInput] = useState(searchFilters.location)
  const [checkIn, setCheckIn] = useState(searchFilters.checkIn || defaultCheckInIso())
  const [checkOut, setCheckOut] = useState(searchFilters.checkOut || defaultCheckOutIso())
  const [dogs, setDogs] = useState(searchFilters.dogsCount || 1)
  const [cats, setCats] = useState(searchFilters.catsCount || 0)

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
      dogsCount: dogs,
      catsCount: cats,
    }))

    const feedElement = document.getElementById('explore-feed')
    if (feedElement) {
      feedElement.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto bg-white rounded-[2rem] p-2 md:p-2.5 shadow-[0_12px_40px_rgba(53,18,74,0.12)] border border-white/80">
      <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1.2fr_1fr_auto] gap-1 items-center">
        <LocationSearchField value={locationInput} onChange={setLocationInput} />

        <DateRangeField
          checkIn={checkIn}
          checkOut={checkOut}
          onChange={(nextCheckIn, nextCheckOut) => {
            setCheckIn(nextCheckIn)
            setCheckOut(nextCheckOut)
          }}
        />

        <PetCountField
          dogs={dogs}
          cats={cats}
          onDogsChange={setDogs}
          onCatsChange={setCats}
        />

        <div className="flex justify-end p-1">
          <Button
            type="button"
            onClick={handleSearch}
            aria-label="Buscar acomodações"
            className="w-full md:w-14 h-12 md:h-14 rounded-2xl md:rounded-full bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] flex items-center justify-center shadow-md shadow-[#FF6F59]/30 btn-hover-effect"
          >
            <Search className="w-5 h-5 text-[#35124A]" />
            <span className="md:hidden ml-2 font-bold text-base">Buscar Acomodações</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
