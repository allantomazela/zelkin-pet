import { useMemo, useState } from 'react'
import { LocateFixed, MapPin } from 'lucide-react'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { searchLocations } from '@/lib/brazilLocations'

interface LocationSearchFieldProps {
  value: string
  onChange: (value: string) => void
  onSelect?: (value: string) => void
  onUseCurrentLocation?: () => void
  isDetectingLocation?: boolean
}

export function LocationSearchField({
  value,
  onChange,
  onSelect,
  onUseCurrentLocation,
  isDetectingLocation = false,
}: LocationSearchFieldProps) {
  const [open, setOpen] = useState(false)
  const suggestions = useMemo(() => searchLocations(value), [value])
  const citySuggestions = suggestions.filter((item) => item.type === 'city')
  const stateSuggestions = suggestions.filter((item) => item.type === 'state')

  const selectLocation = (nextValue: string) => {
    onChange(nextValue)
    onSelect?.(nextValue)
    setOpen(false)
  }

  const handleUseCurrentLocation = () => {
    onUseCurrentLocation?.()
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div
          className="min-w-0 w-full p-3 rounded-2xl hover:bg-gray-50/80 transition-colors text-left cursor-text"
          onClick={() => setOpen(true)}
        >
          <label
            htmlFor="explore-location"
            className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-0.5"
          >
            Onde
          </label>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#FF6F59] flex-shrink-0" />
            <input
              id="explore-location"
              type="text"
              value={value}
              onChange={(event) => {
                onChange(event.target.value)
                setOpen(true)
              }}
              placeholder="Cidade ou estado"
              autoComplete="off"
              className="min-w-0 w-full bg-transparent text-sm font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none"
            />
          </div>
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        side="bottom"
        avoidCollisions={false}
        sideOffset={8}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-[min(100vw-2rem,22rem)] p-2 rounded-2xl shadow-xl border-gray-100"
      >
        <div className="max-h-72 overflow-y-auto">
          {onUseCurrentLocation && (
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={isDetectingLocation}
              className="w-full text-left px-3 py-2 mb-1 rounded-xl text-xs font-bold text-[#35124A] hover:bg-[#EBDDFA] flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#FF6F59] flex-shrink-0" />
              <span>{isDetectingLocation ? 'Localizando...' : 'Usar minha localização'}</span>
            </button>
          )}

          {!value.trim() && (
            <>
              <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Destinos populares
              </p>
              <p className="px-3 pb-1 text-[11px] text-gray-400">
                Digite para buscar qualquer cidade ou estado do Brasil.
              </p>
            </>
          )}

          {citySuggestions.map((item) => (
            <button
              key={`city-${item.value}`}
              type="button"
              onClick={() => selectLocation(item.value)}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-[#EBDDFA] hover:text-[#35124A] flex items-center gap-2 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#FF6F59] flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
              <span className="text-[10px] font-medium text-gray-400">{item.hint}</span>
            </button>
          ))}

          {stateSuggestions.length > 0 && (
            <>
              <p className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Estados
              </p>
              {stateSuggestions.map((item) => (
                <button
                  key={`state-${item.value}`}
                  type="button"
                  onClick={() => selectLocation(item.value)}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-[#EBDDFA] hover:text-[#35124A] flex items-center gap-2 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#35124A] flex-shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  <span className="text-[10px] font-medium text-gray-400">{item.hint}</span>
                </button>
              ))}
            </>
          )}

          {suggestions.length === 0 && (
            <p className="px-3 py-4 text-xs text-gray-500 text-center">
              Nenhuma cidade ou estado encontrado.
            </p>
          )}

          <div className="pt-1 mt-1 border-t border-gray-50">
            <button
              type="button"
              onClick={() => selectLocation('')}
              className="w-full text-left px-3 py-2 rounded-xl text-[11px] font-semibold text-gray-500 hover:bg-gray-50"
            >
              Ver todas as cidades
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
