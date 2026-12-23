import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { getPetSpeciesLabel } from '@/lib/petSpecies'
import type { Pet } from '@/types'

interface CheckoutPetSelectorProps {
  petsCountParam: number
  userPets: Pet[]
  selectedPetIds: string[]
  error?: string
  onChange: (petIds: string[]) => void
}

export function CheckoutPetSelector({
  petsCountParam,
  userPets,
  selectedPetIds,
  error,
  onChange,
}: CheckoutPetSelectorProps) {
  return (
    <div className="bg-white rounded-3xl p-6 border border-gray-100 card-shadow space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            1. Selecione {petsCountParam > 1 ? `${petsCountParam} pets` : 'o pet'} da estadia
          </h2>
          <p className="text-xs text-gray-500">
            Apenas pets com carteira de vacinas regularizada podem ser selecionados. Esta reserva
            pede {petsCountParam === 1 ? '1 pet' : `${petsCountParam} pets`}.
          </p>
        </div>
        <Link to="/pets/novo">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl border-[#FF6F59] text-[#35124A] hover:bg-[#EBDDFA] text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Novo Pet
          </Button>
        </Link>
      </div>

      {userPets.length === 0 ? (
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-800">
          Você não possui nenhum pet cadastrado.{' '}
          <Link to="/pets/novo" className="underline font-bold">
            Cadastre seu pet agora
          </Link>{' '}
          para poder prosseguir.
        </div>
      ) : (
        <div className="space-y-3 pt-2">
          {userPets.map((pet) => {
            const checked = selectedPetIds.includes(pet.id)
            return (
              <label
                key={pet.id}
                htmlFor={`pet-check-${pet.id}`}
                className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  checked
                    ? 'border-[#FF6F59] bg-[#EBDDFA]/50 ring-2 ring-[#FF6F59]/20'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Checkbox
                    id={`pet-check-${pet.id}`}
                    checked={checked}
                    onCheckedChange={(value) => {
                      if (value) {
                        if (selectedPetIds.includes(pet.id) || selectedPetIds.length >= petsCountParam) {
                          return
                        }
                        onChange([...selectedPetIds, pet.id])
                        return
                      }
                      onChange(selectedPetIds.filter((id) => id !== pet.id))
                    }}
                  />
                  <img src={pet.photo} alt={pet.name} className="w-12 h-12 rounded-xl object-cover" />
                  <div>
                    <p className="font-bold text-sm text-gray-900">{pet.name}</p>
                    <p className="text-xs text-gray-500">
                      {getPetSpeciesLabel(pet.species)} • {pet.breed} • {pet.age} • Porte {pet.size}
                    </p>
                  </div>
                </div>

                {pet.isVaccinated ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#35124A] bg-[#EBDDFA] px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Vacinas Ok
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
                    <AlertCircle className="w-3 h-3" /> Vacina Pendente
                  </span>
                )}
              </label>
            )
          })}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 font-medium flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </p>
      )}
    </div>
  )
}
