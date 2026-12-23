import { useEffect, useMemo, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { BRAZIL_STATES, filterCitiesByUf, formatCityLabel } from '@/lib/brazilLocations'

interface HostListingAddressFieldsProps {
  city: string
  state: string
  neighborhood: string
  onCityChange: (value: string) => void
  onStateChange: (value: string) => void
  onNeighborhoodChange: (value: string) => void
}

export function HostListingAddressFields({
  city,
  state,
  neighborhood,
  onCityChange,
  onStateChange,
  onNeighborhoodChange,
}: HostListingAddressFieldsProps) {
  const [cityQuery, setCityQuery] = useState(city)
  const cityOptions = useMemo(() => filterCitiesByUf(state, cityQuery), [state, cityQuery])

  useEffect(() => {
    setCityQuery(city)
  }, [city])

  const handleStateChange = (nextState: string) => {
    onStateChange(nextState)
    onCityChange('')
    setCityQuery('')
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div>
        <Label className="text-xs font-bold text-gray-700 block mb-1">Estado *</Label>
        <Select value={state} onValueChange={handleStateChange}>
          <SelectTrigger className="rounded-xl">
            <SelectValue placeholder="Selecione o estado" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            {BRAZIL_STATES.map((item) => (
              <SelectItem key={item.uf} value={item.uf}>
                {item.name} ({item.uf})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs font-bold text-gray-700 block mb-1">Cidade *</Label>
        <Input
          placeholder={state ? 'Buscar cidade' : 'Escolha o estado antes'}
          value={cityQuery}
          disabled={!state}
          onChange={(event) => {
            setCityQuery(event.target.value)
            onCityChange('')
          }}
          className="rounded-xl"
        />
        {state && (
          <div className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-gray-100 bg-white">
            {cityOptions.map((item) => {
              const label = formatCityLabel(item)
              const selected = city === item.name
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    onCityChange(item.name)
                    setCityQuery(item.name)
                  }}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'bg-[#EBDDFA] text-[#35124A]'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {item.name}
                </button>
              )
            })}
            {cityOptions.length === 0 && (
              <p className="px-3 py-2 text-xs text-gray-500">Nenhuma cidade encontrada.</p>
            )}
            {cityOptions.length > 0 && !cityQuery.trim() && (
              <p className="px-3 py-2 text-[11px] text-gray-400">
                Digite para filtrar entre todas as cidades do estado.
              </p>
            )}
          </div>
        )}
      </div>

      <div>
        <Label className="text-xs font-bold text-gray-700 block mb-1">Bairro *</Label>
        <Input
          placeholder="Ex: Moema"
          value={neighborhood}
          onChange={(event) => onNeighborhoodChange(event.target.value)}
          className="rounded-xl"
          required
        />
      </div>
    </div>
  )
}
