import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface HostRejectBookingModalProps {
  open: boolean
  reason: string
  onReasonChange: (reason: string) => void
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function HostRejectBookingModal({
  open,
  reason,
  onReasonChange,
  onOpenChange,
  onConfirm,
}: HostRejectBookingModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl p-6 bg-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-gray-900">
            Recusar Solicitação de Reserva
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            O tutor será notificado do cancelamento. O motivo abaixo é opcional.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div>
            <Label htmlFor="rej-reason" className="text-xs font-bold text-gray-700 block mb-1">
              Motivo da Recusa (opcional)
            </Label>
            <Textarea
              id="rej-reason"
              rows={3}
              placeholder="Ex: Não estarei disponível nestas datas; espaço atingiu a lotação de cães grandes..."
              value={reason}
              onChange={(event) => onReasonChange(event.target.value)}
              className="rounded-xl border-gray-200 text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="rounded-xl">
              Voltar
            </Button>
            <Button
              size="sm"
              onClick={onConfirm}
              className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl"
            >
              Confirmar Recusa
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
