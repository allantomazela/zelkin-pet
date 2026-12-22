import { AlertCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface NewPetEmergencyStepProps {
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  errors: Record<string, string>
  onNameChange: (value: string) => void
  onPhoneChange: (value: string) => void
  onRelationChange: (value: string) => void
}

export function NewPetEmergencyStep(props: NewPetEmergencyStepProps) {
  return (
    <div className="space-y-5">
      <div className="bg-[#FEF3C7] p-4 rounded-2xl border border-[#FDE68A] flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#B45309] flex-shrink-0 mt-0.5" />
        <p className="text-xs text-[#B45309] leading-relaxed">
          O contato de emergência é acionado caso você esteja inacessível durante a estadia. Pode ser
          um parente, amigo próximo ou o próprio veterinário de confiança.
        </p>
      </div>

      <EmergencyField
        id="em-name"
        label="Nome do Contato de Emergência *"
        placeholder="Ex: Dr. Fernando ou Juliana Mendes"
        value={props.emergencyName}
        error={props.errors.emergencyName}
        onChange={props.onNameChange}
      />
      <EmergencyField
        id="em-phone"
        label="Telefone / WhatsApp *"
        placeholder="Ex: (11) 98111-2233"
        value={props.emergencyPhone}
        error={props.errors.emergencyPhone}
        onChange={props.onPhoneChange}
      />
      <EmergencyField
        id="em-relation"
        label="Relação com o Tutor ou Pet *"
        placeholder="Ex: Veterinário titular, Irmã, Vizinho..."
        value={props.emergencyRelation}
        error={props.errors.emergencyRelation}
        onChange={props.onRelationChange}
      />
    </div>
  )
}

function EmergencyField({
  id,
  label,
  placeholder,
  value,
  error,
  onChange,
}: {
  id: string
  label: string
  placeholder: string
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-xs font-bold text-gray-700 block mb-1">
        {label}
      </Label>
      <Input
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`rounded-xl ${error ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-200'}`}
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  )
}
