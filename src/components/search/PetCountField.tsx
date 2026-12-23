import type { ReactNode } from 'react'
import { Cat, Dog, Minus, Plus } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface PetCountFieldProps {
  dogs: number
  cats: number
  onDogsChange: (value: number) => void
  onCatsChange: (value: number) => void
}

export function PetCountField({ dogs, cats, onDogsChange, onCatsChange }: PetCountFieldProps) {
  const totalPets = dogs + cats

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="w-full p-3 rounded-2xl hover:bg-gray-50/80 transition-colors text-left"
        >
          <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-0.5">
            Quem
          </span>
          <span className="flex items-center gap-2">
            <Dog className="w-4 h-4 text-[#FF6F59] flex-shrink-0" />
            <span className="text-sm font-semibold text-gray-800 truncate">
              {totalPets === 0
                ? 'Nenhum pet'
                : `${totalPets} pet${totalPets > 1 ? 's' : ''} (${dogs} cão, ${cats} gato)`}
            </span>
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-4 rounded-2xl shadow-xl" align="end">
        <div className="space-y-4">
          <PetCounterRow
            icon={<Dog className="w-4 h-4 text-[#FF6F59]" />}
            title="Cães"
            subtitle="Pequeno, médio ou grande"
            value={dogs}
            onDecrease={() => onDogsChange(Math.max(0, dogs - 1))}
            onIncrease={() => onDogsChange(dogs + 1)}
          />
          <div className="pt-2 border-t border-gray-100">
            <PetCounterRow
              icon={<Cat className="w-4 h-4 text-[#FF6F59]" />}
              title="Gatos"
              subtitle="Ambientes telados"
              value={cats}
              onDecrease={() => onCatsChange(Math.max(0, cats - 1))}
              onIncrease={() => onCatsChange(cats + 1)}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

interface PetCounterRowProps {
  icon: ReactNode
  title: string
  subtitle: string
  value: number
  onDecrease: () => void
  onIncrease: () => void
}

function PetCounterRow({
  icon,
  title,
  subtitle,
  value,
  onDecrease,
  onIncrease,
}: PetCounterRowProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        {icon}
        <div>
          <p className="text-sm font-bold text-gray-800">{title}</p>
          <p className="text-xs text-gray-400">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={value <= 0}
          onClick={onDecrease}
          className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-30 hover:border-gray-400"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-bold">{value}</span>
        <button
          type="button"
          onClick={onIncrease}
          className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:border-gray-400"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
