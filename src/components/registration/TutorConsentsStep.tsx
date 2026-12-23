import { Link } from 'react-router-dom'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface TutorConsentsStepProps {
  acceptedTerms: boolean
  acceptedPrivacy: boolean
  declaredTruth: boolean
  errors: Record<string, string>
  onAcceptedTermsChange: (value: boolean) => void
  onAcceptedPrivacyChange: (value: boolean) => void
  onDeclaredTruthChange: (value: boolean) => void
}

export function TutorConsentsStep(props: TutorConsentsStepProps) {
  return (
    <div className="space-y-4">
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[#35124A]">
        <Checkbox
          checked={props.acceptedTerms}
          onCheckedChange={(value) => props.onAcceptedTermsChange(value === true)}
        />
        <span>
          Li e aceito os{' '}
          <Link to="/termos" className="font-semibold text-[#5E2B7E]">
            Termos de Uso
          </Link>
          .
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[#35124A]">
        <Checkbox
          checked={props.acceptedPrivacy}
          onCheckedChange={(value) => props.onAcceptedPrivacyChange(value === true)}
        />
        <span>
          Li e aceito a{' '}
          <Link to="/privacidade" className="font-semibold text-[#5E2B7E]">
            Política de Privacidade
          </Link>
          , inclusive o tratamento de documentos de identidade.
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[#35124A]">
        <Checkbox
          checked={props.declaredTruth}
          onCheckedChange={(value) => props.onDeclaredTruthChange(value === true)}
        />
        <span>Declaro que os dados e documentos enviados são verdadeiros e pertencem a mim.</span>
      </label>
      <RegistrationFieldError message={props.errors.consents} />
      <Label className="sr-only">Consentimentos obrigatórios</Label>
    </div>
  )
}
