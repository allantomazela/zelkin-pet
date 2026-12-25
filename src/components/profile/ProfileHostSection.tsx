import { Link } from 'react-router-dom'
import { AddressFields, type AddressFormValue } from '@/components/registration/AddressFields'
import { HostPixStep } from '@/components/registration/HostPixStep'
import { HostRulesStep } from '@/components/registration/HostRulesStep'
import { ProfileSection } from '@/components/profile/ProfileSection'

interface ProfileHostSectionProps {
  started: boolean
  locked: boolean
  address: AddressFormValue
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  houseRules: string
  declaredResponsibility: boolean
  pixKeyType: 'cpf' | 'email' | 'phone' | 'random'
  pixKey: string
  proofName: string
  errors: Record<string, string>
  onAddressChange: (patch: Partial<AddressFormValue>) => void
  onCepBlur: () => void
  onRulesChange: (patch: Record<string, string | boolean>) => void
  onPixTypeChange: (value: 'cpf' | 'email' | 'phone' | 'random') => void
  onPixKeyChange: (value: string) => void
  onProofChange: (file: File | null) => void
}

export function ProfileHostSection(props: ProfileHostSectionProps) {
  if (!props.started) {
    return (
      <ProfileSection
        title="Cadastro de anfitrião"
        description="Endereço do espaço, regras, comprovante e Pix ficam disponíveis depois que você iniciar o cadastro."
      >
        <Link to="/cadastro-anfitriao" className="inline-flex text-sm font-semibold text-[#5E2B7E]">
          Completar cadastro de anfitrião
        </Link>
      </ProfileSection>
    )
  }

  return (
    <ProfileSection
      title="Cadastro de anfitrião"
      description="Esses dados protegem o pet, o tutor e o repasse futuro. A chave Pix permanece privada."
    >
      {props.locked ? (
        <p className="rounded-2xl bg-[#EBDDFA] px-3 py-2 text-sm text-[#35124A]">
          O cadastro de anfitrião está em análise. Os dados sensíveis ficam bloqueados até a conferência.
        </p>
      ) : (
        <p className="text-xs leading-relaxed text-[#66547A]">
          Alterar endereço, regras, comprovante ou Pix pode enviar o cadastro novamente para análise.
        </p>
      )}
      <fieldset disabled={props.locked} className="space-y-6 disabled:opacity-80">
        <AddressFields
          value={props.address}
          errors={props.errors}
          phoneLabel="Telefone do anfitrião"
          idPrefix="host-"
          onChange={props.onAddressChange}
          onCepBlur={props.onCepBlur}
        />
        <HostRulesStep
          emergencyName={props.emergencyName}
          emergencyPhone={props.emergencyPhone}
          emergencyRelation={props.emergencyRelation}
          houseRules={props.houseRules}
          declaredResponsibility={props.declaredResponsibility}
          errors={props.errors}
          onChange={props.onRulesChange}
        />
        <HostPixStep
          pixKeyType={props.pixKeyType}
          pixKey={props.pixKey}
          proofName={props.proofName}
          errors={props.errors}
          onTypeChange={props.onPixTypeChange}
          onPixKeyChange={props.onPixKeyChange}
          onProofChange={props.onProofChange}
        />
      </fieldset>
    </ProfileSection>
  )
}
