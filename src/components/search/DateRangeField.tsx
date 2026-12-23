import { useState } from 'react'
import { Calendar as CalendarIcon } from 'lucide-react'
import { DateRangeCalendarPanel } from '@/components/search/DateRangeCalendarPanel'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { useIsMobile, useIsShortViewport } from '@/hooks/use-mobile'
import { formatShortBrDate, formatStayRange } from '@/lib/dates'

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
  const isShortViewport = useIsShortViewport()
  const [open, setOpen] = useState(false)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const calendar = (
    <DateRangeCalendarPanel
      checkIn={checkIn}
      checkOut={checkOut}
      today={today}
      monthCount={isMobile || isShortViewport ? 1 : 2}
      onChange={onChange}
      onConfirm={() => setOpen(false)}
    />
  )

  const trigger =
    variant === 'booking' ? (
      <button type="button" className="w-full text-left" aria-label="Selecionar período da hospedagem">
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
        <DrawerContent className="max-h-[92dvh] px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <DrawerHeader>
            <DrawerTitle>Período da hospedagem</DrawerTitle>
            <DrawerDescription>
              Escolha a entrada, depois a saída, e confirme o período.
            </DrawerDescription>
          </DrawerHeader>
          <div className="max-h-[72dvh] overflow-y-auto">{calendar}</div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-3xl w-[min(96vw,48rem)] rounded-3xl p-5 sm:p-6 bg-white">
        <DialogHeader className="sr-only">
          <DialogTitle>Período da hospedagem</DialogTitle>
          <DialogDescription>Escolha a entrada, depois a saída, e confirme o período.</DialogDescription>
        </DialogHeader>
        {calendar}
      </DialogContent>
    </Dialog>
  )
}
