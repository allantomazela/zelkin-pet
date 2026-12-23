import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCpf } from '@/lib/cpf'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface TutorIdentityStepProps {
  legalName: string
  cpf: string
  birthDate: string
  errors: Record<string, string>
  onLegalNameChange: (value: string) => void
  onCpfChange: (value: string) => void
  onBirthDateChange: (value: string) => void
}

export function TutorIdentityStep(props: TutorIdentityStepProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="legalName">Nome completo</Label>
        <Input
          id="legalName"
          value={props.legalName}
          onChange={(event) => props.onLegalNameChange(event.target.value)}
          autoComplete="name"
        />
        <RegistrationFieldError message={props.errors.legalName} />
      </div>
      <div>
        <Label htmlFor="cpf">CPF</Label>
        <Input
          id="cpf"
          inputMode="numeric"
          value={formatCpf(props.cpf)}
          onChange={(event) => props.onCpfChange(event.target.value)}
          autoComplete="off"
        />
        <RegistrationFieldError message={props.errors.cpf} />
      </div>
      <div>
        <Label htmlFor="birthDate">Data de nascimento</Label>
        <Input
          id="birthDate"
          type="date"
          value={props.birthDate}
          onChange={(event) => props.onBirthDateChange(event.target.value)}
        />
        <RegistrationFieldError message={props.errors.birthDate} />
      </div>
    </div>
  )
}
