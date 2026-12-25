import { AddressFields, type AddressFormValue } from '@/components/registration/AddressFields'
import { ProfileSection } from '@/components/profile/ProfileSection'
import { TutorConsentsStep } from '@/components/registration/TutorConsentsStep'
import { TutorDocumentsStep } from '@/components/registration/TutorDocumentsStep'
import { TutorIdentityStep } from '@/components/registration/TutorIdentityStep'

interface ProfileTutorSectionProps {
  locked: boolean
  legalName: string
  cpf: string
  birthDate: string
  address: AddressFormValue
  idDocumentType: 'rg' | 'cnh'
  idFrontName: string
  selfieName: string
  acceptedTerms: boolean
  acceptedPrivacy: boolean
  declaredTruth: boolean
  errors: Record<string, string>
  onLegalNameChange: (value: string) => void
  onCpfChange: (value: string) => void
  onBirthDateChange: (value: string) => void
  onAddressChange: (patch: Partial<AddressFormValue>) => void
  onCepBlur: () => void
  onTypeChange: (value: 'rg' | 'cnh') => void
  onIdFrontChange: (file: File | null) => void
  onSelfieChange: (file: File | null) => void
  onAcceptedTermsChange: (value: boolean) => void
  onAcceptedPrivacyChange: (value: boolean) => void
  onDeclaredTruthChange: (value: boolean) => void
}

export function ProfileTutorSection(props: ProfileTutorSectionProps) {
  return (
    <ProfileSection
      title="Cadastro de tutor"
      description="Identidade, telefone, endereço, documentos e consentimentos exigidos pela plataforma."
    >
      {props.locked ? (
        <p className="rounded-2xl bg-[#EBDDFA] px-3 py-2 text-sm text-[#35124A]">
          O cadastro de tutor está em análise. Os dados sensíveis ficam bloqueados até a conferência.
        </p>
      ) : (
        <p className="text-xs leading-relaxed text-[#66547A]">
          Alterar identidade, endereço ou documentos pode enviar o cadastro novamente para análise.
        </p>
      )}
      <fieldset disabled={props.locked} className="space-y-6 disabled:opacity-80">
        <TutorIdentityStep
          legalName={props.legalName}
          cpf={props.cpf}
          birthDate={props.birthDate}
          errors={props.errors}
          onLegalNameChange={props.onLegalNameChange}
          onCpfChange={props.onCpfChange}
          onBirthDateChange={props.onBirthDateChange}
        />
        <AddressFields
          value={props.address}
          errors={props.errors}
          onChange={props.onAddressChange}
          onCepBlur={props.onCepBlur}
        />
        <TutorDocumentsStep
          idDocumentType={props.idDocumentType}
          idFrontName={props.idFrontName}
          selfieName={props.selfieName}
          errors={props.errors}
          onTypeChange={props.onTypeChange}
          onIdFrontChange={props.onIdFrontChange}
          onSelfieChange={props.onSelfieChange}
        />
        <TutorConsentsStep
          acceptedTerms={props.acceptedTerms}
          acceptedPrivacy={props.acceptedPrivacy}
          declaredTruth={props.declaredTruth}
          errors={props.errors}
          onAcceptedTermsChange={props.onAcceptedTermsChange}
          onAcceptedPrivacyChange={props.onAcceptedPrivacyChange}
          onDeclaredTruthChange={props.onDeclaredTruthChange}
        />
      </fieldset>
    </ProfileSection>
  )
}
