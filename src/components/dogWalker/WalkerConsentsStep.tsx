import { Link } from 'react-router-dom'
import { Checkbox } from '@/components/ui/checkbox'
import { RegistrationFieldError } from '@/components/registration/RegistrationFieldError'

interface WalkerConsentsStepProps {
  legalName: string
  declaredResponsibility: boolean
  acceptedTerms: boolean
  errors: Record<string, string>
  onDeclaredResponsibilityChange: (value: boolean) => void
  onAcceptedTermsChange: (value: boolean) => void
}

export function WalkerConsentsStep(props: WalkerConsentsStepProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#FAF5FC] px-3 py-3 text-sm text-[#35124A]">
        Identidade já validada: <span className="font-semibold">{props.legalName || 'cadastro aprovado'}</span>
      </div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[#35124A]">
        <Checkbox
          checked={props.declaredResponsibility}
          onCheckedChange={(value) => props.onDeclaredResponsibilityChange(value === true)}
        />
        <span>
          Declaro que posso passear cães com segurança, que os dados do serviço são verdadeiros e
          que posso ser acionado pelos tutores.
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
