import { Link } from 'react-router-dom'
import { Checkbox } from '@/components/ui/checkbox'
import { DocumentUploadField } from '@/components/registration/DocumentUploadField'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface VetDocumentsStepProps {
  crmvCardName: string
  declaredResponsibility: boolean
  acceptedTerms: boolean
  errors: Record<string, string>
  onCrmvCardChange: (file: File | null) => void
  onDeclaredResponsibilityChange: (value: boolean) => void
  onAcceptedTermsChange: (value: boolean) => void
}

export function VetDocumentsStep(props: VetDocumentsStepProps) {
  return (
    <div className="space-y-4">
      <DocumentUploadField
        id="crmv-card"
        label="Carteira ou certidão do CRMV"
        hint="Envie JPG, PNG, WEBP ou PDF. O arquivo fica em área privada."
        fileName={props.crmvCardName}
        error={props.errors.crmvCard}
        onFileChange={props.onCrmvCardChange}
      />
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[#35124A]">
        <Checkbox
          checked={props.declaredResponsibility}
          onCheckedChange={(value) => props.onDeclaredResponsibilityChange(value === true)}
        />
        <span>
          Declaro que sou médico-veterinário habilitado, que o CRMV é verdadeiro e que posso ser
          acionado quando necessário.
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[#35124A]">
        <Checkbox
          checked={props.acceptedTerms}
          onCheckedChange={(value) => props.onAcceptedTermsChange(value === true)}
        />
        <span>
          Li e aceito os{' '}
          <Link to="/termos" className="font-semibold text-[#5E2B7E]">
            Termos de Uso
          </Link>{' '}
          e a{' '}
          <Link to="/privacidade" className="font-semibold text-[#5E2B7E]">
            Privacidade
          </Link>
          . O cadastro é gratuito.
        </span>
      </label>
      <RegistrationFieldError message={props.errors.consents} />
    </div>
  )
}
