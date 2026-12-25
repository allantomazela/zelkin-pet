import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCpf } from '@/lib/cpf'
import { normalizeCrmvNumber } from '@/lib/veterinarian'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface VetIdentityStepProps {
  legalName: string
  cpf: string
  crmvNumber: string
  crmvState: string
  clinicName: string
  errors: Record<string, string>
  onLegalNameChange: (value: string) => void
  onCpfChange: (value: string) => void
  onCrmvNumberChange: (value: string) => void
  onCrmvStateChange: (value: string) => void
  onClinicNameChange: (value: string) => void
}

export function VetIdentityStep(props: VetIdentityStepProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="vetLegalName">Nome completo</Label>
        <Input
          id="vetLegalName"
          value={props.legalName}
          onChange={(event) => props.onLegalNameChange(event.target.value)}
          autoComplete="name"
        />
        <RegistrationFieldError message={props.errors.legalName} />
      </div>
      <div>
        <Label htmlFor="vetCpf">CPF</Label>
        <Input
          id="vetCpf"
          inputMode="numeric"
          value={formatCpf(props.cpf)}
          onChange={(event) => props.onCpfChange(event.target.value)}
        />
        <RegistrationFieldError message={props.errors.cpf} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="vetCrmvNumber">Número do CRMV</Label>
          <Input
            id="vetCrmvNumber"
            inputMode="numeric"
            value={props.crmvNumber}
            onChange={(event) => props.onCrmvNumberChange(normalizeCrmvNumber(event.target.value))}
          />
          <RegistrationFieldError message={props.errors.crmvNumber} />
        </div>
        <div>
          <Label htmlFor="vetCrmvState">UF do CRMV</Label>
          <Input
            id="vetCrmvState"
            maxLength={2}
            value={props.crmvState}
            onChange={(event) => props.onCrmvStateChange(event.target.value.toUpperCase())}
          />
          <RegistrationFieldError message={props.errors.crmvState} />
        </div>
      </div>
      <div>
        <Label htmlFor="vetClinicName">Clínica ou consultório</Label>
        <Input
          id="vetClinicName"
          value={props.clinicName}
          onChange={(event) => props.onClinicNameChange(event.target.value)}
        />
        <RegistrationFieldError message={props.errors.clinicName} />
      </div>
    </div>
  )
}
