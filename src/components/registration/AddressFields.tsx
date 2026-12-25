import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatCep } from '@/lib/registrationRules'
import { formatBrazilPhone } from '@/lib/brazilPhone'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

export interface AddressFormValue {
  phone: string
  cep: string
  street: string
  addressNumber: string
  complement: string
  neighborhood: string
  city: string
  state: string
}

interface AddressFieldsProps {
  value: AddressFormValue
  errors: Record<string, string>
  phoneLabel?: string
  idPrefix?: string
  onChange: (patch: Partial<AddressFormValue>) => void
  onCepBlur: () => void
}

export function AddressFields({
  value,
  errors,
  phoneLabel = 'Telefone',
  idPrefix = '',
  onChange,
  onCepBlur,
}: AddressFieldsProps) {
  const fieldId = (name: string) => `${idPrefix}${name}`

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor={fieldId('phone')}>{phoneLabel}</Label>
        <Input
          id={fieldId('phone')}
          inputMode="tel"
          value={formatBrazilPhone(value.phone)}
          onChange={(event) => onChange({ phone: event.target.value })}
        />
        <RegistrationFieldError message={errors.phone} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={fieldId('cep')}>CEP</Label>
          <Input
            id={fieldId('cep')}
            inputMode="numeric"
            value={formatCep(value.cep)}
            onChange={(event) => onChange({ cep: event.target.value })}
            onBlur={onCepBlur}
          />
          <RegistrationFieldError message={errors.cep} />
        </div>
        <div>
          <Label htmlFor={fieldId('state')}>UF</Label>
          <Input
            id={fieldId('state')}
            maxLength={2}
            value={value.state}
            onChange={(event) => onChange({ state: event.target.value.toUpperCase() })}
          />
          <RegistrationFieldError message={errors.state} />
        </div>
      </div>
      <div>
        <Label htmlFor={fieldId('street')}>Rua</Label>
        <Input
          id={fieldId('street')}
          value={value.street}
          onChange={(event) => onChange({ street: event.target.value })}
        />
        <RegistrationFieldError message={errors.street} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={fieldId('addressNumber')}>Número</Label>
          <Input
            id={fieldId('addressNumber')}
            value={value.addressNumber}
            onChange={(event) => onChange({ addressNumber: event.target.value })}
          />
          <RegistrationFieldError message={errors.addressNumber} />
        </div>
        <div>
          <Label htmlFor={fieldId('complement')}>Complemento</Label>
          <Input
            id={fieldId('complement')}
            value={value.complement}
            onChange={(event) => onChange({ complement: event.target.value })}
          />
        </div>
      </div>
      <div>
        <Label htmlFor={fieldId('neighborhood')}>Bairro</Label>
        <Input
          id={fieldId('neighborhood')}
          value={value.neighborhood}
          onChange={(event) => onChange({ neighborhood: event.target.value })}
        />
        <RegistrationFieldError message={errors.neighborhood} />
      </div>
      <div>
        <Label htmlFor={fieldId('city')}>Cidade</Label>
        <Input
          id={fieldId('city')}
          value={value.city}
          onChange={(event) => onChange({ city: event.target.value })}
        />
        <RegistrationFieldError message={errors.city} />
      </div>
    </div>
  )
}
