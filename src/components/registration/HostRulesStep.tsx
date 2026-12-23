import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { formatBrazilPhone } from '@/lib/brazilPhone'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface HostRulesStepProps {
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  houseRules: string
  declaredResponsibility: boolean
  errors: Record<string, string>
  onChange: (patch: Record<string, string | boolean>) => void
}

export function HostRulesStep(props: HostRulesStepProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="emergencyName">Contato de emergência</Label>
        <Input
          id="emergencyName"
          value={props.emergencyName}
          onChange={(event) => props.onChange({ emergencyName: event.target.value })}
        />
        <RegistrationFieldError message={props.errors.emergencyName} />
      </div>
      <div>
        <Label htmlFor="emergencyPhone">Telefone de emergência</Label>
        <Input
          id="emergencyPhone"
          inputMode="tel"
          value={formatBrazilPhone(props.emergencyPhone)}
          onChange={(event) => props.onChange({ emergencyPhone: event.target.value })}
        />
        <RegistrationFieldError message={props.errors.emergencyPhone} />
      </div>
      <div>
        <Label htmlFor="emergencyRelation">Vínculo</Label>
        <Input
          id="emergencyRelation"
          value={props.emergencyRelation}
          onChange={(event) => props.onChange({ emergencyRelation: event.target.value })}
        />
        <RegistrationFieldError message={props.errors.emergencyRelation} />
      </div>
      <div>
        <Label htmlFor="houseRules">Regras da casa</Label>
        <Textarea
          id="houseRules"
          value={props.houseRules}
          onChange={(event) => props.onChange({ houseRules: event.target.value })}
        />
        <RegistrationFieldError message={props.errors.houseRules} />
      </div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[#35124A]">
        <Checkbox
          checked={props.declaredResponsibility}
          onCheckedChange={(value) => props.onChange({ declaredResponsibility: value === true })}
        />
        <span>
          Declaro que o espaço é seguro para pets, que as informações são verdadeiras e que serei
          responsável pelo cuidado durante a estadia.
        </span>
      </label>
      <RegistrationFieldError message={props.errors.declaredResponsibility} />
    </div>
  )
}
