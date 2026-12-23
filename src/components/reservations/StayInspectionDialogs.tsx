import { Clock, ShieldCheck } from 'lucide-react'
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

interface CheckInDialogProps {
  open: boolean
  coatHealthy: boolean
  gatesInspected: boolean
  netsChecked: boolean
  noToxicPlants: boolean
  notes: string
  onOpenChange: (open: boolean) => void
  onCoatHealthyChange: (value: boolean) => void
  onGatesInspectedChange: (value: boolean) => void
  onNetsCheckedChange: (value: boolean) => void
  onNoToxicPlantsChange: (value: boolean) => void
  onNotesChange: (value: string) => void
  onConfirm: () => void
}

export function CheckInDialog(props: CheckInDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl p-6 bg-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#FF6F59]" />
            Checklist Fotográfico de Check-in
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Checklist de check-in preenchido pelo anfitrião na chegada do pet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2 text-xs">
          <div className="space-y-2 bg-gray-50 p-3 rounded-2xl border border-gray-100">
            <p className="font-bold text-gray-800">Itens Inspecionados na Entrada:</p>
            <InspectionCheck
              label="Pelagem, pele e olhos sem lesões visíveis"
              checked={props.coatHealthy}
              onChange={props.onCoatHealthyChange}
            />
            <InspectionCheck
              label="Portões duplos fechados com trinco seguro"
              checked={props.gatesInspected}
              onChange={props.onGatesInspectedChange}
            />
            <InspectionCheck
              label="Telas de proteção das janelas íntegras"
              checked={props.netsChecked}
              onChange={props.onNetsCheckedChange}
            />
            <InspectionCheck
              label="Sem plantas tóxicas ao alcance do pet"
              checked={props.noToxicPlants}
              onChange={props.onNoToxicPlantsChange}
            />
          </div>

          <div>
            <Label className="text-xs font-bold text-gray-700 block mb-1">Observações de Entrada</Label>
            <Textarea
              rows={2}
              value={props.notes}
              onChange={(event) => props.onNotesChange(event.target.value)}
              className="rounded-xl text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => props.onOpenChange(false)} className="rounded-xl">
              Voltar
            </Button>
            <Button
              size="sm"
              onClick={props.onConfirm}
              className="bg-[#FF6F59] hover:bg-[#F75A42] text-[#35124A] font-bold rounded-xl"
            >
              Confirmar Check-in
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface CheckOutDialogProps {
  open: boolean
  securityDeposit: number
  tutorConfirmed: boolean
  hostConfirmed: boolean
  onOpenChange: (open: boolean) => void
  onTutorConfirmedChange: (value: boolean) => void
  onHostConfirmedChange: (value: boolean) => void
  onConfirm: () => void
}

export function CheckOutDialog(props: CheckOutDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl p-6 bg-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#FF6F59]" />
            Validação Mútua de Check-out
          </DialogTitle>
          <DialogDescription className="text-xs text-gray-500">
            Ao confirmar a devolução sem avarias, o depósito caução é estornado integralmente ao
            tutor.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2 text-xs">
          <div className="p-3 bg-[#EBDDFA] rounded-2xl border border-[#E3D6EC] text-[#35124A]">
            <p className="font-bold">Caução a ser liberada: R$ {props.securityDeposit.toFixed(2)}</p>
            <p className="text-[11px] mt-0.5">
              O estorno é processado automaticamente no cartão do tutor.
            </p>
          </div>

          <div className="space-y-2 bg-gray-50 p-3 rounded-2xl border border-gray-100">
            <InspectionCheck
              label="Tutor confirma recebimento do pet saudável"
              checked={props.tutorConfirmed}
              onChange={props.onTutorConfirmedChange}
            />
            <InspectionCheck
              label="Anfitrião confirma espaço sem danos materiais"
              checked={props.hostConfirmed}
              onChange={props.onHostConfirmedChange}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => props.onOpenChange(false)} className="rounded-xl">
              Cancelar
            </Button>
            <Button
              size="sm"
              onClick={props.onConfirm}
              className="bg-[#35124A] hover:bg-[#5E2B7E] text-white font-bold rounded-xl"
            >
              Liberar Caução & Finalizar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function InspectionCheck({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="rounded text-[#FF6F59]"
      />
      <span>{label}</span>
    </label>
  )
}
