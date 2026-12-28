import { PET_SIZE_OPTIONS } from '@/lib/dogWalker'
import type { PetSize } from '@/types'

interface WalkerSizeFieldsProps {
  acceptedSizes: PetSize[]
  onChange: (sizes: PetSize[]) => void
}

export function WalkerSizeFields({ acceptedSizes, onChange }: WalkerSizeFieldsProps) {
  const toggleSize = (size: PetSize) => {
    if (acceptedSizes.includes(size)) {
      onChange(acceptedSizes.filter((item) => item !== size))
      return
    }
    onChange([...acceptedSizes, size])
  }

  return (
    <div>
      <p className="mb-2 text-xs font-bold text-gray-700">Portes de cão atendidos *</p>
      <div className="grid grid-cols-3 gap-2">
        {PET_SIZE_OPTIONS.map((option) => {
          const selected = acceptedSizes.includes(option.id)
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => toggleSize(option.id)}
              className={`rounded-xl border p-2.5 text-center transition-all ${
                selected
                  ? 'border-[#FF6F59] bg-[#EBDDFA] text-[#35124A]'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <span className="block text-xs font-bold">{option.id}</span>
              <span className="text-[11px] text-gray-500">{option.description}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
