import { PET_SPECIES_OPTIONS } from '@/lib/petSpecies'
import type { PetSpecies } from '@/types'

interface HostAcceptedSpeciesFieldsProps {
  acceptedSpecies: PetSpecies[]
  onChange: (species: PetSpecies[]) => void
}

export function HostAcceptedSpeciesFields({
  acceptedSpecies,
  onChange,
}: HostAcceptedSpeciesFieldsProps) {
  const toggleSpecies = (species: PetSpecies) => {
    if (acceptedSpecies.includes(species)) {
      onChange(acceptedSpecies.filter((item) => item !== species))
      return
    }
    onChange([...acceptedSpecies, species])
  }

  return (
    <div>
      <p className="text-xs font-bold text-gray-700 mb-2">Tipos de pet aceitos *</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {PET_SPECIES_OPTIONS.map((option) => {
          const selected = acceptedSpecies.includes(option.id)
          const Icon = option.icon
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => toggleSpecies(option.id)}
              className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                selected
                  ? 'bg-[#EBDDFA] border-[#FF6F59] text-[#35124A]'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="text-xs font-bold">{option.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
