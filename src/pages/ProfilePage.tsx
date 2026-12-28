import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PageMeta } from '@/components/seo/PageMeta'
import { ProfileHostSection } from '@/components/profile/ProfileHostSection'
import { ProfilePublicSection } from '@/components/profile/ProfilePublicSection'
import { ProfileTutorSection } from '@/components/profile/ProfileTutorSection'
import { ProfileVetSection } from '@/components/profile/ProfileVetSection'
import { ProfileWalkerSection } from '@/components/profile/ProfileWalkerSection'
import { useData } from '@/context/DataContext'
import { useProfileEditor } from '@/hooks/useProfileEditor'
import { PAGE_META } from '@/lib/pageMeta'
import {
  canEditHostProfile,
  isHostProfileLocked,
  isTutorProfileLocked,
  profilePersonaLabel,
  registrationStatusLabel,
} from '@/lib/profileLocks'
import { needsTutorRegistration } from '@/lib/registrationAccess'

export default function ProfilePage() {
  const { currentUser } = useData()
  const editor = useProfileEditor()

  if (editor.loading) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Carregando seu perfil...</p>
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:py-16">
      <PageMeta title={PAGE_META.profile.title} description={PAGE_META.profile.description} />
      <div className="space-y-3">
        <h1 className="text-3xl text-[#35124A]">Meu perfil</h1>
        <p className="text-sm leading-relaxed text-[#66547A]">
          Atualize foto, dados públicos e os requisitos do cadastro. Documentos e Pix ficam em área
          privada.
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-[#EBDDFA] text-[#35124A] hover:bg-[#EBDDFA]">
            {profilePersonaLabel(currentUser)}
          </Badge>
          <Badge variant="outline">Tutor: {registrationStatusLabel(currentUser.tutorRegistrationStatus)}</Badge>
          <Badge variant="outline">
            Anfitrião: {registrationStatusLabel(currentUser.hostRegistrationStatus)}
          </Badge>
          <Badge variant="outline">
            Veterinário: {registrationStatusLabel(currentUser.vetRegistrationStatus)}
          </Badge>
          <Badge variant="outline">
            Dog walker: {registrationStatusLabel(currentUser.walkerRegistrationStatus)}
          </Badge>
        </div>
        {needsTutorRegistration(currentUser) ? (
          <p className="rounded-2xl bg-[#FFF4F1] px-3 py-2 text-sm text-[#35124A]">
            Complete o cadastro de tutor para reservar e cadastrar pets.{' '}
            <Link to="/cadastro" className="font-semibold text-[#5E2B7E]">
              Abrir o assistente de cadastro
            </Link>
          </p>
        ) : null}
      </div>

      <ProfilePublicSection
        displayName={editor.displayName}
        email={currentUser.email}
        bio={editor.bio}
        avatarPreview={editor.avatarPreview}
        errors={editor.errors}
        onDisplayNameChange={editor.setDisplayName}
        onBioChange={editor.setBio}
        onAvatarChange={editor.handleAvatarChange}
      />

      <ProfileTutorSection
        locked={isTutorProfileLocked(currentUser)}
        legalName={editor.legalName}
        cpf={editor.cpf}
        birthDate={editor.birthDate}
        address={editor.tutorAddress}
        idDocumentType={editor.idDocumentType}
        idFrontName={editor.idFrontName}
        selfieName={editor.selfieName}
        acceptedTerms={editor.acceptedTerms}
        acceptedPrivacy={editor.acceptedPrivacy}
        declaredTruth={editor.declaredTruth}
        errors={editor.errors}
        onLegalNameChange={editor.setLegalName}
        onCpfChange={editor.setCpf}
        onBirthDateChange={editor.setBirthDate}
        onAddressChange={editor.onTutorAddressChange}
        onCepBlur={editor.onTutorCepBlur}
        onTypeChange={editor.setIdDocumentType}
        onIdFrontChange={editor.setIdFront}
        onSelfieChange={editor.setSelfie}
        onAcceptedTermsChange={editor.setAcceptedTerms}
        onAcceptedPrivacyChange={editor.setAcceptedPrivacy}
        onDeclaredTruthChange={editor.setDeclaredTruth}
      />

      <ProfileHostSection
        started={canEditHostProfile(currentUser)}
        locked={isHostProfileLocked(currentUser)}
        address={editor.hostAddress}
        emergencyName={editor.emergencyName}
        emergencyPhone={editor.emergencyPhone}
        emergencyRelation={editor.emergencyRelation}
        houseRules={editor.houseRules}
        declaredResponsibility={editor.declaredResponsibility}
        pixKeyType={editor.pixKeyType}
        pixKey={editor.pixKey}
        proofName={editor.proofName}
        errors={editor.hostErrors}
        onAddressChange={editor.onHostAddressChange}
        onCepBlur={editor.onHostCepBlur}
        onRulesChange={editor.onHostRulesChange}
        onPixTypeChange={editor.setPixKeyType}
        onPixKeyChange={editor.setPixKey}
        onProofChange={editor.setProof}
      />

      {editor.errors.submit ? (
        <p className="text-sm font-semibold text-[#B3261E]">{editor.errors.submit}</p>
      ) : null}

      <Button
        type="button"
        onClick={() => {
          void editor.handleSave()
        }}
        disabled={editor.saving}
        className="h-11 w-full bg-[#FF6F59] font-bold text-[#35124A] hover:bg-[#F75A42] sm:w-auto"
      >
        {editor.saving ? 'Salvando...' : 'Salvar perfil'}
      </Button>

      <ProfileVetSection />
      <ProfileWalkerSection />
    </div>
  )
}
