import { useMemo, useState } from 'react'
import type { DateRange, Matcher } from 'react-day-picker'
import { ptBR } from 'date-fns/locale'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { formatShortBrDate, nightsBetween, parseIsoDate, toIsoDate } from '@/lib/dates'

interface DateRangeCalendarPanelProps {
  checkIn: string
  checkOut: string
  today: Date
  monthCount: number
  onChange: (checkIn: string, checkOut: string) => void
  onConfirm: () => void
}

export function DateRangeCalendarPanel({
  checkIn,
  checkOut,
  today,
  monthCount,
  onChange,
  onConfirm,
}: DateRangeCalendarPanelProps) {
  const [hoveredDate, setHoveredDate] = useState<Date>()
  const selected = toDateRange(checkIn, checkOut)
  const waitingForCheckout = Boolean(checkIn) && !checkOut
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0
  const previewRange = useMemo(
    () => (waitingForCheckout ? buildPreviewRange(checkIn, hoveredDate) : undefined),
    [waitingForCheckout, checkIn, hoveredDate],
  )

  const handleSelect = (_range: DateRange | undefined, triggerDate: Date) => {
    if (!triggerDate) return

    const clicked = toIsoDate(triggerDate)
    const startingNewRange = !checkIn || Boolean(checkOut)

    if (startingNewRange || clicked <= checkIn) {
      onChange(clicked, '')
      setHoveredDate(undefined)
      return
    }

    onChange(checkIn, clicked)
    setHoveredDate(undefined)
  }

  return (
    <div className="space-y-3 pb-16">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold text-[#35124A]">Escolha o período</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {waitingForCheckout
              ? 'Agora toque no dia de saída.'
              : 'Toque primeiro no dia de entrada e depois no de saída.'}
          </p>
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

      <div className="grid grid-cols-2 gap-2">
        <DateStepChip label="Entrada" value={checkIn} active={!checkIn || waitingForCheckout} />
        <DateStepChip label="Saída" value={checkOut} active={waitingForCheckout} />
      </div>

      <Calendar
        mode="range"
        locale={ptBR}
        weekStartsOn={0}
        numberOfMonths={monthCount}
        showOutsideDays={false}
        selected={selected}
        onSelect={handleSelect}
        disabled={{ before: today }}
        defaultMonth={selected?.from ?? today}
        onDayMouseEnter={(date) => setHoveredDate(date)}
        onDayMouseLeave={() => setHoveredDate(undefined)}
        modifiers={{ preview: previewRange }}
        modifiersClassNames={{
          preview: 'bg-[#F3E8FB] text-[#35124A]',
        }}
        labels={{
          labelPrevious: () => 'Mês anterior',
          labelNext: () => 'Próximo mês',
        }}
        className="mx-auto bg-white p-0 [--cell-size:2.35rem]"
        classNames={{
          months: 'relative flex flex-col gap-4 md:flex-row md:gap-6',
          month: 'flex w-full flex-col gap-2',
          day: 'group/day relative flex flex-1 items-center justify-center select-none p-0 text-center',
          range_start: 'bg-[#EBDDFA] rounded-l-full',
          range_middle: 'bg-[#EBDDFA] rounded-none',
          range_end: 'bg-[#EBDDFA] rounded-r-full',
          today: 'font-bold text-[#35124A]',
          day_button:
            'data-[range-start=true]:bg-[#FF6F59] data-[range-start=true]:text-[#35124A] data-[range-start=true]:rounded-full data-[range-end=true]:bg-[#FF6F59] data-[range-end=true]:text-[#35124A] data-[range-end=true]:rounded-full data-[range-middle=true]:bg-[#EBDDFA] data-[range-middle=true]:text-[#35124A] data-[range-middle=true]:rounded-none data-[range-middle=true]:w-full data-[range-middle=true]:hover:bg-[#EBDDFA] data-[preview=true]:bg-[#F3E8FB] data-[preview=true]:text-[#35124A] data-[preview=true]:rounded-none data-[preview=true]:w-full data-[preview=true]:hover:bg-[#F3E8FB]',
        }}
      />

      <div className="sticky bottom-0 flex items-center justify-between gap-3 pt-2 border-t border-gray-100 bg-white">
        <p className="text-xs font-semibold text-gray-600">
          {nights > 0 ? `${nights} ${nights === 1 ? 'noite' : 'noites'}` : 'Selecione entrada e saída'}
        </p>
        <Button
          type="button"
          disabled={!checkIn || !checkOut}
          onClick={onConfirm}
          className="h-10 rounded-xl bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold px-4"
        >
          Confirmar
        </Button>
      </div>
    </div>
  )
}

function DateStepChip({
  label,
  value,
  active,
}: {
  label: string
  value: string
  active: boolean
}) {
  return (
    <div
      className={`rounded-2xl border px-3 py-2 ${
        active ? 'border-[#FF6F59] bg-[#FFF4F1]' : 'border-gray-200 bg-white'
      }`}
    >
      <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">{label}</span>
      <span className="text-sm font-bold text-[#35124A]">
        {value ? formatShortBrDate(value) : 'Escolher'}
      </span>
    </div>
  )
}

function toDateRange(checkIn: string, checkOut: string): DateRange | undefined {
  const from = parseIsoDate(checkIn)
  const to = parseIsoDate(checkOut)
  if (!from) return undefined
  return { from, to }
}

function buildPreviewRange(checkIn: string, hoveredDate?: Date): Matcher | undefined {
  const from = parseIsoDate(checkIn)
  if (!from || !hoveredDate || hoveredDate <= from) return undefined

  return (date: Date) => date > from && date <= hoveredDate
}
