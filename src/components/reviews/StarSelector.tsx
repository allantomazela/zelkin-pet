import { Star } from 'lucide-react'

interface StarSelectorProps {
  value: number
  onChange: (value: number) => void
}

export function StarSelector({ value, onChange }: StarSelectorProps) {
  return (
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="p-1 star-pop focus:outline-none"
        >
          <Star
            className={`w-6 h-6 transition-colors ${
              star <= value ? 'fill-[#EAB308] text-[#EAB308]' : 'text-gray-300 hover:text-[#EAB308]'
            }`}
          />
        </button>
      ))}
      <span className="ml-2 text-xs font-bold text-gray-700">{value}.0</span>
    </div>
  )
}
