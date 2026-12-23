import { useState } from 'react'
import { Calendar as CalendarIcon } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { ptBR } from 'date-fns/locale'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { useIsMobile } from '@/hooks/use-mobile'
import { formatShortBrDate, formatStayRange, parseIsoDate, toIsoDate } from '@/lib/dates'

interface DateRangeFieldProps {
  checkIn: string
  checkOut: string
  onChange: (checkIn: string, checkOut: string) => void
  variant?: 'search' | 'booking'
}

export function DateRangeField({
  checkIn,
  checkOut,
  onChange,
  variant = 'search',
}: DateRangeFieldProps) {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const selected = toDateRange(checkIn, checkOut)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const handleSelect = (_range: DateRange | undefined, triggerDate: Date) => {
    if (!triggerDate) return

    const clicked = toIsoDate(triggerDate)
    const startingNewRange = !checkIn || Boolean(checkOut)

    if (startingNewRange || clicked <= checkIn) {
      onChange(clicked, '')
      return
    }

    onChange(checkIn, clicked)
    setOpen(false)
  }

  const calendar = (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <p className="text-sm font-bold text-[#35124A]">Escolha o período</p>
          <p className="text-xs text-gray-500">Toque na entrada e depois na saída.</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          className="h-8 px-2 text-xs font-semibold text-gray-500"
          onClick={() => onChange('', '')}
        >
          Limpar
        </Button>
      </div>
      <Calendar
        mode="range"
        locale={ptBR}
        weekStartsOn={0}
        numberOfMonths={isMobile ? 1 : 2}
        showOutsideDays={false}
        selected={selected}
        onSelect={handleSelect}
        disabled={{ before: today }}
        defaultMonth={selected?.from ?? today}
        labels={{
          labelPrevious: () => 'Mês anterior',
          labelNext: () => 'Próximo mês',
        }}
        className="mx-auto [--cell-size:2.35rem]"
        classNames={{
          months: 'relative flex flex-col gap-8 md:flex-row',
        }}
      />
    </div>
  )

  const trigger =
    variant === 'booking' ? (
      <button
        type="button"
        className="w-full text-left"
        aria-label="Selecionar período da hospedagem"
      >
        <div className="grid grid-cols-2 divide-x divide-gray-200">
          <div className="p-3 bg-gray-50/50">
            <span className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Check-in</span>
            <span className="font-semibold text-gray-800">
              {checkIn ? formatShortBrDate(checkIn) : 'Selecionar'}
            </span>
          </div>
          <div className="p-3 bg-gray-50/50">
            <span className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Check-out</span>
            <span className="font-semibold text-gray-800">
              {checkOut ? formatShortBrDate(checkOut) : 'Selecionar'}
            </span>
          </div>
        </div>
      </button>
    ) : (
      <button
        type="button"
        className="w-full p-3 rounded-2xl hover:bg-gray-50/80 transition-colors text-left"
        aria-label="Selecionar período da hospedagem"
      >
        <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-0.5">
          Quando
        </span>
        <span className="flex items-center gap-2 text-sm font-semibold text-gray-800">
          <CalendarIcon className="w-4 h-4 text-[#FF6F59] flex-shrink-0" />
          {formatStayRange(checkIn, checkOut)}
        </span>
      </button>
    )

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent className="px-4 pb-6">
          <DrawerHeader>
            <DrawerTitle>Período da hospedagem</DrawerTitle>
            <DrawerDescription>Selecione a entrada e a saída do seu pet.</DrawerDescription>
          </DrawerHeader>
          {calendar}
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        align={variant === 'booking' ? 'end' : 'center'}
        side="bottom"
        avoidCollisions={false}
        sideOffset={8}
        className="w-auto p-4 rounded-3xl shadow-xl border-gray-100"
      >
        {calendar}
      </PopoverContent>
    </Popover>
  )
}

function toDateRange(checkIn: string, checkOut: string): DateRange | undefined {
  const from = parseIsoDate(checkIn)
  const to = parseIsoDate(checkOut)
  if (!from) return undefined
  return { from, to }
}
