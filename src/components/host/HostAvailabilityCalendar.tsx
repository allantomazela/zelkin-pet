import { useState } from 'react'
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import type { Listing } from '@/types'

interface HostAvailabilityCalendarProps {
  listing: Listing
}

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

export function HostAvailabilityCalendar({ listing }: HostAvailabilityCalendarProps) {
  const { bookings, toggleCalendarDate } = useData()
  const { toast } = useToast()
  const [calMonth, setCalMonth] = useState(new Date().getMonth())
  const [calYear, setCalYear] = useState(new Date().getFullYear())

  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate()
  const firstDayOffset = new Date(calYear, calMonth, 1).getDay()

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11)
      setCalYear((year) => year - 1)
      return
    }
    setCalMonth((month) => month - 1)
  }

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0)
      setCalYear((year) => year + 1)
      return
    }
    setCalMonth((month) => month + 1)
  }

  const getDateStatus = (day: number) => {
    const formattedDate = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

    if (listing.calendarBlockedDates.includes(formattedDate)) {
      return { status: 'blocked' as const, dateStr: formattedDate }
    }

    const isBooked = bookings.some(
      (booking) =>
        booking.listingId === listing.id &&
        (booking.status === 'confirmed' || booking.status === 'in_progress') &&
        formattedDate >= booking.checkIn &&
        formattedDate <= booking.checkOut,
    )
    if (isBooked) return { status: 'reserved' as const, dateStr: formattedDate }

    const isPending = bookings.some(
      (booking) =>
        booking.listingId === listing.id &&
        booking.status === 'pending' &&
        formattedDate >= booking.checkIn &&
        formattedDate <= booking.checkOut,
    )
    if (isPending) return { status: 'provisional' as const, dateStr: formattedDate }

    return { status: 'available' as const, dateStr: formattedDate }
  }

  const handleDayClick = (day: number) => {
    const { status, dateStr } = getDateStatus(day)
    if (status === 'reserved') {
      toast({
        title: 'Data com reserva confirmada',
        description: 'Esta data possui hóspedes confirmados e não pode ser alterada diretamente.',
      })
      return
    }

    toggleCalendarDate(listing.id, dateStr)
    toast({
      title: status === 'blocked' ? 'Data desbloqueada' : 'Data bloqueada',
      description: `Dia ${day} de ${MONTH_NAMES[calMonth]} agora está ${status === 'blocked' ? 'disponível' : 'bloqueado'}.`,
    })
  }

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 card-shadow space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">Calendário de Disponibilidade</h2>
          <p className="text-xs text-gray-500">
            Clique em uma data livre para <strong>bloquear</strong>; clique em uma data bloqueada
            para <strong>liberar</strong>.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-gray-800">
            {MONTH_NAMES[calMonth]} de {calYear}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" onClick={handlePrevMonth} className="w-8 h-8 rounded-xl">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleNextMonth} className="w-8 h-8 rounded-xl">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs font-semibold pt-2 border-t border-gray-100">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-[#FF6F59]" />
          <span>Disponível</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-[#DC2626]" />
          <span>Reservado (Confirmado)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-[#EAB308]" />
          <span>Provisional (Solicitado)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-gray-300 flex items-center justify-center">
            <Lock className="w-2.5 h-2.5 text-gray-600" />
          </span>
          <span>Bloqueado pelo Host</span>
        </div>
      </div>

      <div className="border border-gray-200 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-7 bg-gray-50 text-center py-2.5 text-xs font-bold text-gray-500 border-b border-gray-200">
          <span>Dom</span>
          <span>Seg</span>
          <span>Ter</span>
          <span>Qua</span>
          <span>Qui</span>
          <span>Sex</span>
          <span>Sáb</span>
        </div>
        <div className="grid grid-cols-7 divide-x divide-y divide-gray-100 bg-white">
          {Array.from({ length: firstDayOffset }).map((_, index) => (
            <div key={`blank-${index}`} className="h-20 bg-gray-50/40 p-2" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, index) => {
            const day = index + 1
            const { status } = getDateStatus(day)
            let bgClasses = 'bg-white hover:bg-gray-50 text-gray-800'
            let indicator = <span className="w-2 h-2 rounded-full bg-[#FF6F59]" />

            if (status === 'blocked') {
              bgClasses = 'bg-gray-100 text-gray-400'
              indicator = <Lock className="w-3.5 h-3.5 text-gray-500" />
            } else if (status === 'reserved') {
              bgClasses = 'bg-red-50 text-red-900 font-bold'
              indicator = <span className="w-2 h-2 rounded-full bg-red-600" />
            } else if (status === 'provisional') {
              bgClasses = 'bg-amber-50 text-amber-900 font-bold'
              indicator = <span className="w-2 h-2 rounded-full bg-amber-500" />
            }

            return (
              <button
                key={`day-${day}`}
                type="button"
                onClick={() => handleDayClick(day)}
                className={`h-20 p-2 flex flex-col justify-between text-left transition-colors cursor-pointer ${bgClasses}`}
              >
                <span className="text-xs font-bold">{day}</span>
                <div className="flex items-center justify-between">
                  {indicator}
                  <span className="text-[10px] uppercase font-semibold opacity-70">
                    {status === 'blocked' ? 'Bloq' : status === 'reserved' ? 'Res' : 'Livre'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
