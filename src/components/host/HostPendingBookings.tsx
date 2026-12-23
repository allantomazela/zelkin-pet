import { CheckCircle2, Eye, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useData } from '@/context/DataContext'
import { MEDIA_FALLBACK } from '@/lib/mediaFallback'
import type { Booking } from '@/types'

interface HostPendingBookingsProps {
  pendingBookings: Booking[]
  onOpenPet: (petId: string) => void
  onApprove: (bookingId: string) => void
  onReject: (bookingId: string) => void
}

export function HostPendingBookings({
  pendingBookings,
  onOpenPet,
  onApprove,
  onReject,
}: HostPendingBookingsProps) {
  const { pets, users } = useData()

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 card-shadow">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">
            Solicitações Pendentes ({pendingBookings.length})
          </h2>
          <p className="text-xs text-gray-500">
            Analise a ficha médica e comportamental do pet antes de aceitar.
          </p>
        </div>
        {pendingBookings.length > 0 && (
          <Badge className="bg-amber-100 text-amber-800 border-none font-bold">
            Aguardando Resposta
          </Badge>
        )}
      </div>

      {pendingBookings.length === 0 ? (
        <div className="p-8 text-center bg-[#FAF5FC] rounded-2xl border border-gray-100">
          <CheckCircle2 className="w-10 h-10 text-[#FF6F59] mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">Nenhuma solicitação pendente no momento</p>
          <p className="text-xs text-gray-500 mt-1">
            Todas as novas reservas solicitadas por tutores aparecerão aqui com a ficha completa do
            pet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingBookings.map((booking) => {
            const pet = pets.find((item) => item.id === booking.petId)
            const tutor = users.find((user) => user.id === booking.tutorId)
            return (
              <div
                key={booking.id}
                className="bg-[#FAF5FC] rounded-2xl p-5 border border-gray-200/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={pet?.photo || MEDIA_FALLBACK}
                    alt={pet?.name || 'Pet'}
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#FF6F59]/40"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-gray-900">{pet?.name}</h3>
                      <span className="text-xs text-gray-500">
                        ({pet?.breed}, {pet?.age})
                      </span>
                      {pet?.isVaccinated && (
                        <Badge className="bg-[#EBDDFA] text-[#35124A] text-[10px] font-bold border-none">
                          Vacinas Ok
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Tutor: <strong>{tutor?.name}</strong> • Datas:{' '}
                      <strong>{booking.checkIn}</strong> até <strong>{booking.checkOut}</strong> (
                      {booking.nights} noites)
                    </p>
                    <p className="text-xs text-[#35124A] font-bold mt-0.5">
                      Você recebe: R${' '}
                      {(booking.baseTotal + booking.petExtraFee + booking.cleaningFee - booking.serviceFee).toFixed(2)}{' '}
                      (Caução: R$ {booking.securityDeposit})
                    </p>
                    {booking.healthInstructions && (
                      <p className="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded mt-1.5 border border-amber-200">
                        Obs do Tutor: {booking.healthInstructions}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenPet(booking.petId)}
                    className="rounded-xl border-gray-200 text-xs font-bold text-gray-700 hover:bg-[#EBDDFA] hover:text-[#35124A] flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Ver Ficha do Pet
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => onApprove(booking.id)}
                    className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Aprovar
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onReject(booking.id)}
                    className="text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Rejeitar
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
