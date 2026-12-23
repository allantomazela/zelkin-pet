import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DocumentUploadField } from '@/components/registration/DocumentUploadField'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface HostPixStepProps {
  pixKeyType: 'cpf' | 'email' | 'phone' | 'random'
  pixKey: string
  proofName: string
  errors: Record<string, string>
  onTypeChange: (value: 'cpf' | 'email' | 'phone' | 'random') => void
  onPixKeyChange: (value: string) => void
  onProofChange: (file: File | null) => void
}

export function HostPixStep(props: HostPixStepProps) {
  return (
    <div className="space-y-4">
      <DocumentUploadField
        id="proofOfAddress"
        label="Comprovante de endereço"
        hint="Conta de luz, água ou documento equivalente dos últimos 90 dias."
        fileName={props.proofName}
        error={props.errors.proof}
        onFileChange={props.onProofChange}
      />
      <div>
        <Label htmlFor="pixKeyType">Tipo da chave Pix</Label>
        <Select
          value={props.pixKeyType}
          onValueChange={(value) => props.onTypeChange(value as HostPixStepProps['pixKeyType'])}
        >
          <SelectTrigger id="pixKeyType">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cpf">CPF</SelectItem>
            <SelectItem value="email">E-mail</SelectItem>
            <SelectItem value="phone">Telefone</SelectItem>
            <SelectItem value="random">Chave aleatória</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="pixKey">Chave Pix</Label>
        <Input
          id="pixKey"
          value={props.pixKey}
          onChange={(event) => props.onPixKeyChange(event.target.value)}
        />
        <RegistrationFieldError message={props.errors.pixKey} />
      </div>
      <p className="text-xs leading-relaxed text-[#66547A]">
        A chave Pix fica guardada para o pagamento futuro. Nenhuma cobrança é feita agora.
      </p>
    </div>
  )
}
