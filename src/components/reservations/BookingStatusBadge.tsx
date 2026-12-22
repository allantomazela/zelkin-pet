import { Badge } from '@/components/ui/badge'
import type { BookingStatus } from '@/types'

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  switch (status) {
    case 'pending':
      return (
        <Badge className="bg-amber-100 text-amber-800 border-none font-bold text-xs">Pendente</Badge>
      )
    case 'confirmed':
      return (
        <Badge className="bg-blue-100 text-blue-800 border-none font-bold text-xs">Confirmada</Badge>
      )
    case 'in_progress':
      return (
        <Badge className="bg-[#EBDDFA] text-[#35124A] border-[#E3D6EC] font-bold text-xs">
          Em Andamento 🐾
        </Badge>
      )
    case 'completed':
      return (
        <Badge className="bg-gray-100 text-gray-800 border-none font-bold text-xs">Concluída</Badge>
      )
    case 'cancelled':
      return (
        <Badge className="bg-red-100 text-red-800 border-none font-bold text-xs">Cancelada</Badge>
      )
  }
}
