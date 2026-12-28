import { useCallback, useState } from 'react'
import { ProfessionalProfileSection } from '@/components/profile/ProfessionalProfileSection'
import { AddressFields } from '@/components/registration/AddressFields'
import { WhatsAppField } from '@/components/registration/WhatsAppField'
import { VetDocumentsStep } from '@/components/veterinarian/VetDocumentsStep'
import { VetIdentityStep } from '@/components/veterinarian/VetIdentityStep'
import { VetPracticeStep } from '@/components/veterinarian/VetPracticeStep'
import { useData } from '@/context/DataContext'
import { useProfessionalProfile } from '@/hooks/useProfessionalProfile'
import { mapVetProfileForm, professionalAddress, vetProfileErrors } from '@/lib/professionalProfileForm'
import { saveVetProfile } from '@/services/professionalProfile'

export function ProfileVetSection() {
  const { currentUser } = useData()
  const [crmvCard, setCrmvCard] = useState<File | null>(null)
  const [hasCrmvCard, setHasCrmvCard] = useState(false)
  const onLoaded = useCallback((_row: unknown, documents: string[]) => {
    setHasCrmvCard(documents.includes('crmv_card'))
  }, [])

  const editor = useProfessionalProfile({
    label: 'veterinário',
    status: currentUser.vetRegistrationStatus,
    mapForm: mapVetProfileForm,
    hasDraft: hasVetDraft,
    validate: (form) => vetProfileErrors(form, Boolean(crmvCard) || hasCrmvCard),
    save: (form, approved) => saveVetProfile(currentUser.id, approved, form, crmvCard),
    extraChanges: Boolean(crmvCard),
    onLoaded,
    onSaved: () => {
      setHasCrmvCard(true)
      setCrmvCard(null)
    },
  })
  const { form, errors, patch } = editor

  return (
    <ProfessionalProfileSection
      id="perfil-veterinario"
      title="Cadastro de veterinário"
      description="Contato, clínica e atendimento exibidos no diretório. CPF e carteira do CRMV ficam privados."
      hint="Contato, endereço e atendimento são atualizados na hora. Mudar nome, CPF, CRMV ou a carteira envia o perfil para nova conferência."
      startHref="/seja-veterinario"
      startLabel="Começar cadastro de veterinário"
      saveLabel="Salvar dados de veterinário"
      status={currentUser.vetRegistrationStatus}
      editor={editor}
    >
      {form ? (
        <>
          <VetIdentityStep
            {...form}
            errors={errors}
            onLegalNameChange={(legalName) => patch({ legalName })}
            onCpfChange={(cpf) => patch({ cpf })}
            onCrmvNumberChange={(crmvNumber) => patch({ crmvNumber })}
            onCrmvStateChange={(crmvState) => patch({ crmvState })}
            onClinicNameChange={(clinicName) => patch({ clinicName })}
          />
          <div className="space-y-4">
            <AddressFields
              value={professionalAddress(form)}
              errors={errors}
              phoneLabel="Telefone profissional"
              idPrefix="vet-"
              onChange={patch}
              onCepBlur={editor.lookupCep}
            />
            <WhatsAppField
              id="vetWhatsapp"
              value={form.whatsapp}
              error={errors.whatsapp}
              onChange={(whatsapp) => patch({ whatsapp })}
            />
          </div>
          <VetPracticeStep
            {...form}
            errors={errors}
            onAcceptedSpeciesChange={(acceptedSpecies) => patch({ acceptedSpecies })}
            onBioChange={(bio) => patch({ bio })}
            onOffersEmergencyChange={(offersEmergency) => patch({ offersEmergency })}
            onOffers24hChange={(offers24h) => patch({ offers24h })}
            onHomeVisitsChange={(homeVisits) => patch({ homeVisits })}
          />
          <VetDocumentsStep
            crmvCardName={crmvCard?.name || (hasCrmvCard ? 'CRMV já enviado' : '')}
            declaredResponsibility={form.declaredResponsibility}
            acceptedTerms={form.acceptedTerms}
            errors={errors}
            onCrmvCardChange={setCrmvCard}
            onDeclaredResponsibilityChange={(declaredResponsibility) => patch({ declaredResponsibility })}
            onAcceptedTermsChange={(acceptedTerms) => patch({ acceptedTerms })}
          />
        </>
      ) : null}
    </ProfessionalProfileSection>
  )
}

function hasVetDraft(row: { vet_crmv_number?: string | null }) {
  return Boolean(row.vet_crmv_number)
}
