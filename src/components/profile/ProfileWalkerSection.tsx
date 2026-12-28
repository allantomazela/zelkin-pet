import { useCallback, useState } from 'react'
import { WalkerConsentsStep } from '@/components/dogWalker/WalkerConsentsStep'
import { WalkerPracticeStep } from '@/components/dogWalker/WalkerPracticeStep'
import { ProfessionalProfileSection } from '@/components/profile/ProfessionalProfileSection'
import { AddressFields } from '@/components/registration/AddressFields'
import { WhatsAppField } from '@/components/registration/WhatsAppField'
import { useData } from '@/context/DataContext'
import { useProfessionalProfile } from '@/hooks/useProfessionalProfile'
import {
  mapWalkerProfileForm,
  professionalAddress,
  walkerProfileErrors,
} from '@/lib/professionalProfileForm'
import { saveWalkerProfile } from '@/services/professionalProfile'

export function ProfileWalkerSection() {
  const { currentUser } = useData()
  const [legalName, setLegalName] = useState('')
  const onLoaded = useCallback((row: { legal_name?: string | null }) => {
    setLegalName(row.legal_name ?? '')
  }, [])

  const editor = useProfessionalProfile({
    label: 'dog walker',
    status: currentUser.walkerRegistrationStatus,
    mapForm: mapWalkerProfileForm,
    hasDraft: hasWalkerDraft,
    validate: walkerProfileErrors,
    save: (form, approved) => saveWalkerProfile(currentUser.id, approved, form),
    onLoaded,
  })
  const { form, errors, patch } = editor

  return (
    <ProfessionalProfileSection
      id="perfil-dog-walker"
      title="Cadastro de dog walker"
      description="Contato, região e formato do passeio exibidos no diretório."
      hint="As alterações são conferidas pelo sistema e aplicadas no diretório."
      startHref="/seja-dog-walker"
      startLabel="Começar cadastro de dog walker"
      saveLabel="Salvar dados de dog walker"
      status={currentUser.walkerRegistrationStatus}
      editor={editor}
    >
      {form ? (
        <>
          <div className="space-y-4">
            <AddressFields
              value={professionalAddress(form)}
              errors={errors}
              phoneLabel="Telefone para acionamento"
              idPrefix="walker-"
              onChange={patch}
              onCepBlur={editor.lookupCep}
            />
            <WhatsAppField
              id="walkerWhatsapp"
              value={form.whatsapp}
              error={errors.whatsapp}
              onChange={(whatsapp) => patch({ whatsapp })}
            />
          </div>
          <WalkerPracticeStep
            {...form}
            errors={errors}
            onAcceptedSizesChange={(acceptedSizes) => patch({ acceptedSizes })}
            onMaxDogsChange={(maxDogs) => patch({ maxDogs })}
            onDurationMinutesChange={(durationMinutes) => patch({ durationMinutes })}
            onAvailableWeekdaysChange={(availableWeekdays) => patch({ availableWeekdays })}
            onAvailableWeekendsChange={(availableWeekends) => patch({ availableWeekends })}
            onOffersPickupChange={(offersPickup) => patch({ offersPickup })}
            onBioChange={(bio) => patch({ bio })}
          />
          <WalkerConsentsStep
            legalName={legalName}
            declaredResponsibility={form.declaredResponsibility}
            acceptedTerms={form.acceptedTerms}
            errors={errors}
            onDeclaredResponsibilityChange={(declaredResponsibility) => patch({ declaredResponsibility })}
            onAcceptedTermsChange={(acceptedTerms) => patch({ acceptedTerms })}
          />
        </>
      ) : null}
    </ProfessionalProfileSection>
  )
}

function hasWalkerDraft(row: { walker_phone?: string | null }) {
  return Boolean(row.walker_phone)
}
