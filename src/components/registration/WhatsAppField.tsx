import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'
import { formatBrazilPhone } from '@/lib/brazilPhone'

interface WhatsAppFieldProps {
  id: string
  value: string
  error?: string
  onChange: (value: string) => void
}

export function WhatsAppField({ id, value, error, onChange }: WhatsAppFieldProps) {
  return (
    <div>
      <Label htmlFor={id}>WhatsApp (opcional)</Label>
      <Input
        id={id}
        inputMode="tel"
        value={formatBrazilPhone(value)}
        onChange={(event) => onChange(event.target.value)}
      />
      <p className="mt-1 text-xs text-[#66547A]">Se ficar em branco, usamos o telefone informado.</p>
      <RegistrationFieldError message={error} />
    </div>
  )
}
