import { useState } from 'react'
import type { ReactNode } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useIsMobile } from '@/hooks/use-mobile'
import {
  PET_SPECIES_OPTIONS,
  formatPetCountsSummary,
  totalPetCount,
  type PetCounts,
} from '@/lib/petSpecies'
import type { PetSpecies } from '@/types'

interface PetCountFieldProps {
  petCounts: PetCounts
  onChange: (counts: PetCounts) => void
}

export function PetCountField({ petCounts, onChange }: PetCountFieldProps) {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const totalPets = totalPetCount(petCounts)

  const trigger = (
    <button
      type="button"
      className="w-full p-3 rounded-2xl hover:bg-gray-50/80 transition-colors text-left"
      aria-label={`Quem ${formatPetCountsSummary(petCounts)}`}
    >
      <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-0.5">
        Quem
      </span>
      <span className="text-sm font-semibold text-gray-800 truncate block">
        {formatPetCountsSummary(petCounts)}
      </span>
    </button>
  )

  const panel = (
    <PetCountPanel petCounts={petCounts} totalPets={totalPets} onChange={onChange} />
  )

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent className="max-h-[92dvh] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <DrawerHeader>
            <DrawerTitle>Pets da hospedagem</DrawerTitle>
            <DrawerDescription>Escolha quantos pets e de quais tipos.</DrawerDescription>
          </DrawerHeader>
          <div className="max-h-[70dvh] overflow-y-auto px-1 pb-2">{panel}</div>
          <Button
            type="button"
            onClick={() => setOpen(false)}
            className="h-10 rounded-xl bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold"
          >
            Confirmar
          </Button>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className="z-[70] w-96 max-w-[calc(100vw-2rem-env(safe-area-inset-left)-env(safe-area-inset-right))] overflow-hidden p-4 rounded-2xl shadow-xl"
        align="end"
        side="bottom"
        collisionPadding={12}
        sideOffset={8}
      >
        {panel}
      </PopoverContent>
    </Popover>
  )
}

function PetCountPanel({
  petCounts,
  totalPets,
  onChange,
}: {
  petCounts: PetCounts
  totalPets: number
  onChange: (counts: PetCounts) => void
}) {
  const updateCount = (species: PetSpecies, nextValue: number) => {
    onChange({ ...petCounts, [species]: Math.max(0, nextValue) })
  }

  return (
    <>
      <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
        Quantos pets e de quais tipos
      </p>
      <ScrollArea className="h-72 pr-3">
        <div className="space-y-3 w-full">
          {PET_SPECIES_OPTIONS.map((option) => {
            const Icon = option.icon
            const value = petCounts[option.id]
            return (
              <PetCounterRow
                key={option.id}
                icon={<Icon className="w-4 h-4 text-[#FF6F59]" />}
                title={option.plural}
                subtitle={option.searchHint}
                value={value}
                onDecrease={() => updateCount(option.id, value - 1)}
                onIncrease={() => updateCount(option.id, value + 1)}
              />
            )
          })}
        </div>
      </ScrollArea>
      <p className="text-[11px] text-gray-400 mt-3">
        {totalPets === 0 ? 'Informe ao menos um pet para filtrar.' : `${totalPets} pet${totalPets > 1 ? 's' : ''} no total`}
      </p>
    </>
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
    <div className="flex w-full items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        {icon}
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-800">{title}</p>
          <p className="text-xs text-gray-400 truncate">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          aria-label={`Diminuir ${title}`}
          disabled={value <= 0}
          onClick={onDecrease}
          className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-30 hover:border-gray-400"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-5 text-center text-sm font-bold">{value}</span>
        <button
          type="button"
          aria-label={`Aumentar ${title}`}
          onClick={onIncrease}
          className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:border-gray-400"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
