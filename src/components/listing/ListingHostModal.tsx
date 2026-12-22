import { CheckCircle, ShieldCheck, UserCheck } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { User } from '@/types'

interface ListingHostModalProps {
  host: User
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ListingHostModal({ host, open, onOpenChange }: ListingHostModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl p-6 bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#FF6F59]" />
            Perfil do Anfitrião
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Informações verificadas pela equipe de segurança do Zelkin Pet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-4 bg-[#FAF5FC] p-4 rounded-2xl border border-gray-100">
            <img
              src={host.avatar}
              alt={host.name}
              className="w-16 h-16 rounded-full object-cover ring-2 ring-[#FF6F59]"
            />
            <div>
              <h4 className="font-bold text-base text-gray-900">{host.name}</h4>
              <p className="text-xs text-[#35124A] font-semibold">
                ⭐ {host.rating} • {host.reviewsCount} avaliações positivas
              </p>
              <p className="text-[11px] text-gray-400">Membro desde {host.joinedDate}</p>
            </div>
          </div>

          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              Biografia & Experiência
            </h5>
            <p className="text-xs text-gray-700 leading-relaxed bg-white p-3 rounded-xl border border-gray-100">
              {host.bio}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 bg-[#EBDDFA] rounded-xl border border-[#E3D6EC] text-[#35124A] font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Identidade Checada
            </div>
            <div className="p-3 bg-[#EBDDFA] rounded-xl border border-[#E3D6EC] text-[#35124A] font-semibold flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> Vistoria Presencial
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
