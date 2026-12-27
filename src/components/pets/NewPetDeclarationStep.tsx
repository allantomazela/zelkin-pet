import { Link } from 'react-router-dom'
import { Checkbox } from '@/components/ui/checkbox'
import { PET_HEALTH_DECLARATION_TEXT } from '@/lib/petVaccines'

interface NewPetDeclarationStepProps {
  declaredResponsibility: boolean
  error?: string
  onDeclaredResponsibilityChange: (value: boolean) => void
}

export function NewPetDeclarationStep(props: NewPetDeclarationStepProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#E3D6EC] bg-[#FAF5FC] p-4 text-sm leading-relaxed text-[#35124A]">
        A Zelkin Pet usa estes dados para a segurança da estadia, do passeio e do próprio pet. A
        plataforma não substitui o veterinário e não confere o carimbo da carteirinha.
      </div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-[#35124A]">
        <Checkbox
          checked={props.declaredResponsibility}
          onCheckedChange={(value) => props.onDeclaredResponsibilityChange(value === true)}
        />
        <span>
          {PET_HEALTH_DECLARATION_TEXT} Li e aceito os{' '}
          <Link to="/termos" className="font-semibold text-[#5E2B7E]">
            Termos de Uso
          </Link>{' '}
          e a{' '}
          <Link to="/privacidade" className="font-semibold text-[#5E2B7E]">
            Privacidade
          </Link>
          .
        </span>
      </label>
      {props.error ? <p className="text-xs text-red-600">{props.error}</p> : null}
    </div>
  )
}
