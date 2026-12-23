import { FilterX } from 'lucide-react'
import { PET_CATEGORIES, SPACE_TYPES } from '@/components/home/homeCategories'

interface IndexFiltersProps {
  selectedCategory?: string
  selectedType: string
  hasActiveFilters: boolean
  onSelectCategory: (categoryId: string) => void
  onSelectType: (type: string) => void
  onClearFilters: () => void
}

export function IndexFilters({
  selectedCategory,
  selectedType,
  hasActiveFilters,
  onSelectCategory,
  onSelectType,
  onClearFilters,
}: IndexFiltersProps) {
  return (
    <section className="sticky sticky-below-header z-20 py-4 sm:py-6 bg-white/95 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-[1200px] mx-auto px-4">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {PET_CATEGORIES.map((category) => {
            const Icon = category.icon
            const isSelected = selectedCategory === category.id
            return (
              <button
                key={category.id || 'all'}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-[#35124A] text-white border-[#35124A] shadow-md shadow-[#35124A]/20 scale-[1.02]'
                    : 'bg-white text-[#66547A] border-gray-200 hover:border-[#FF6F59] hover:text-[#35124A]'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#EBDDFA] text-[#35124A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                {category.label}
              </button>
            )
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-center gap-3 text-xs">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="font-semibold text-gray-500">Tipo de espaço:</span>
            <div className="flex flex-wrap justify-center gap-1.5">
              {SPACE_TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => onSelectType(type.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    selectedType === type.id
                      ? 'bg-[#EBDDFA] text-[#35124A]'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-[#DC2626] hover:underline flex items-center gap-1 font-semibold"
            >
              <FilterX className="w-3.5 h-3.5" />
              Limpar filtros
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
