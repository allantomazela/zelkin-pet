import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { AddressFields, type AddressFormValue } from '@/components/registration/AddressFields'
import { RegistrationStatusNotice } from '@/components/registration/RegistrationStatusNotice'
import { RegistrationWizardLayout } from '@/components/registration/RegistrationWizardLayout'
import { VetDocumentsStep } from '@/components/veterinarian/VetDocumentsStep'
import { VetIdentityStep } from '@/components/veterinarian/VetIdentityStep'
import { VetPracticeStep } from '@/components/veterinarian/VetPracticeStep'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { applyCepAddress } from '@/lib/applyCepAddress'
import { canOperateAsVet } from '@/lib/registrationAccess'
import { describeRegistrationFlags } from '@/lib/registrationFlags'
import { contactErrors, vetIdentityErrors, vetPracticeErrors } from '@/lib/registrationRules'
import { ALL_PET_SPECIES } from '@/lib/petSpecies'
import { loadOwnDocuments, loadOwnPrivateProfile, saveProfileDocument } from '@/services/registration'
import { saveVetRegistration, submitVetRegistration } from '@/services/veterinarians'
import { uploadKycDocument } from '@/services/storage'
import type { PetSpecies } from '@/types'

const EMPTY_ADDRESS: AddressFormValue = {
  phone: '',
  cep: '',
  street: '',
  addressNumber: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
}

export default function VetOnboardingPage() {
  const { toast } = useToast()
  const { currentUser, refreshUser } = useData()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [legalName, setLegalName] = useState('')
  const [cpf, setCpf] = useState('')
  const [crmvNumber, setCrmvNumber] = useState('')
  const [crmvState, setCrmvState] = useState('')
  const [clinicName, setClinicName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [address, setAddress] = useState<AddressFormValue>(EMPTY_ADDRESS)
  const [bio, setBio] = useState('')
  const [acceptedSpecies, setAcceptedSpecies] = useState<PetSpecies[]>([...ALL_PET_SPECIES])
  const [offersEmergency, setOffersEmergency] = useState(false)
  const [offers24h, setOffers24h] = useState(false)
  const [homeVisits, setHomeVisits] = useState(false)
  const [crmvCard, setCrmvCard] = useState<File | null>(null)
  const [hasCrmvCard, setHasCrmvCard] = useState(false)
  const [declaredResponsibility, setDeclaredResponsibility] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([loadOwnPrivateProfile(currentUser.id), loadOwnDocuments(currentUser.id)])
      .then(([profile, documents]) => {
        if (cancelled || !profile) return
        setLegalName(profile.vet_legal_name || profile.legal_name || '')
        setCpf(profile.vet_cpf || profile.cpf || '')
        setCrmvNumber(profile.vet_crmv_number ?? '')
        setCrmvState(profile.vet_crmv_state ?? '')
        setClinicName(profile.vet_clinic_name ?? '')
        setWhatsapp(profile.vet_whatsapp ?? '')
        setAddress({
          phone: profile.vet_phone ?? '',
          cep: profile.vet_cep ?? '',
          street: profile.vet_street ?? '',
          addressNumber: profile.vet_address_number ?? '',
          complement: profile.vet_complement ?? '',
          neighborhood: profile.vet_neighborhood ?? '',
          city: profile.vet_city ?? '',
          state: profile.vet_state ?? '',
        })
        setBio(profile.vet_bio ?? '')
        if (Array.isArray(profile.vet_accepted_species) && profile.vet_accepted_species.length > 0) {
          setAcceptedSpecies(profile.vet_accepted_species)
        }
        setOffersEmergency(Boolean(profile.vet_offers_emergency))
        setOffers24h(Boolean(profile.vet_offers_24h))
        setHomeVisits(Boolean(profile.vet_home_visits))
        setDeclaredResponsibility(Boolean(profile.declared_vet_responsibility_at))
        setAcceptedTerms(Boolean(profile.accepted_vet_terms_at))
        setHasCrmvCard(documents.some((item) => item.kind === 'crmv_card'))
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar o cadastro de veterinário',
          description: error instanceof Error ? error.message : 'Tente novamente.',
          variant: 'destructive',
        })
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [currentUser.id, toast])

  if (canOperateAsVet(currentUser)) return <Navigate to="/veterinario" replace />
  if (currentUser.vetRegistrationStatus === 'pending_review') {
    return (
      <RegistrationStatusNotice
        title="Cadastro profissional em análise"
        description="Recebemos o CRMV e os dados de atendimento. A equipe vai conferir o registro antes de publicar o perfil."
      />
    )
  }

  const persistVet = () =>
    saveVetRegistration(currentUser.id, {
      legalName,
      cpf,
      crmvNumber,
      crmvState,
      clinicName,
      phone: address.phone,
      whatsapp,
      cep: address.cep,
      street: address.street,
      addressNumber: address.addressNumber,
      complement: address.complement,
      neighborhood: address.neighborhood,
      city: address.city,
      state: address.state,
      bio,
      acceptedSpecies,
      offersEmergency,
      offers24h,
      homeVisits,
      declaredResponsibility,
      acceptedTerms,
    })

  const handleNext = async () => {
    setSubmitting(true)
    try {
      if (step === 1) {
        const nextErrors = vetIdentityErrors({ legalName, cpf, crmvNumber, crmvState, clinicName })
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistVet()
        setStep(2)
        return
      }
      if (step === 2) {
        const nextErrors = contactErrors(address)
        if (whatsapp && contactErrors({ ...address, phone: whatsapp }).phone) {
          nextErrors.whatsapp = 'Informe um WhatsApp válido ou deixe em branco.'
        }
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistVet()
        setStep(3)
        return
      }
      if (step === 3) {
        const nextErrors = vetPracticeErrors({ acceptedSpecies, bio })
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistVet()
        setStep(4)
        return
      }

      const nextErrors: Record<string, string> = {}
      if (!crmvCard && !hasCrmvCard) nextErrors.crmvCard = 'Envie a carteira do CRMV.'
      if (!declaredResponsibility || !acceptedTerms) {
        nextErrors.consents = 'Confirme a habilitação profissional e aceite os termos.'
      }
      setErrors(nextErrors)
      if (Object.keys(nextErrors).length) return
      await persistVet()
      if (crmvCard) {
        const path = await uploadKycDocument(currentUser.id, crmvCard)
        await saveProfileDocument(currentUser.id, 'crmv_card', path)
      }
      const result = await submitVetRegistration()
      await refreshUser()
      if (result.status === 'pending_review') {
        toast({
          title: 'Cadastro em análise',
          description: 'A equipe vai conferir o CRMV antes de publicar o perfil.',
        })
        return
      }
      setErrors({ submit: describeRegistrationFlags(result.flags).join(' ') })
    } catch (error) {
      toast({
        title: 'Não foi possível salvar o cadastro de veterinário',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Carregando cadastro de veterinário...</p>
  }

  return (
    <>
      <PageMeta
        title="Cadastro de veterinário — Zelkin Pet"
        description="Cadastre-se gratuitamente com CRMV para ser acionado quando necessário."
      />
      <RegistrationWizardLayout
        title={['Identidade profissional', 'Contato e clínica', 'Atendimento', 'CRMV e consentimentos'][step - 1]}
        description={
          [
            'Informe nome, CPF e CRMV exatamente como no registro profissional.',
            'O telefone e o WhatsApp serão usados para acionamento depois da aprovação.',
            'Diga quais pets você atende e se pode ser chamado em emergência.',
            'O documento fica privado. O cadastro é gratuito.',
          ][step - 1]
        }
        step={step}
        totalSteps={4}
        onBack={step > 1 ? () => setStep(step - 1) : undefined}
        onNext={handleNext}
        nextLabel={step === 4 ? 'Enviar cadastro' : 'Continuar'}
        submitting={submitting}
      >
        {currentUser.vetRegistrationStatus === 'rejected' ? (
          <p className="rounded-2xl bg-[#FDECEC] px-3 py-2 text-sm text-[#B3261E]">
            O cadastro profissional foi recusado. Corrija os dados e envie novamente.
          </p>
        ) : null}
        {step === 1 ? (
          <VetIdentityStep
            legalName={legalName}
            cpf={cpf}
            crmvNumber={crmvNumber}
            crmvState={crmvState}
            clinicName={clinicName}
            errors={errors}
            onLegalNameChange={setLegalName}
            onCpfChange={setCpf}
            onCrmvNumberChange={setCrmvNumber}
            onCrmvStateChange={setCrmvState}
            onClinicNameChange={setClinicName}
          />
        ) : null}
        {step === 2 ? (
          <div className="space-y-4">
            <AddressFields
              value={address}
              errors={errors}
              phoneLabel="Telefone profissional"
              onChange={(patch) => setAddress((current) => ({ ...current, ...patch }))}
              onCepBlur={() => {
                void applyCepAddress(address.cep, (found) =>
                  setAddress((current) => ({ ...current, ...found })),
                )
              }}
            />
            <div>
              <label htmlFor="vetWhatsapp" className="text-sm font-medium text-[#35124A]">
                WhatsApp (opcional)
              </label>
              <input
                id="vetWhatsapp"
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={whatsapp}
                onChange={(event) => setWhatsapp(event.target.value)}
              />
              {errors.whatsapp ? <p className="mt-1 text-sm text-[#B3261E]">{errors.whatsapp}</p> : null}
            </div>
          </div>
        ) : null}
        {step === 3 ? (
          <VetPracticeStep
            acceptedSpecies={acceptedSpecies}
            bio={bio}
            offersEmergency={offersEmergency}
            offers24h={offers24h}
            homeVisits={homeVisits}
            errors={errors}
            onAcceptedSpeciesChange={setAcceptedSpecies}
            onBioChange={setBio}
            onOffersEmergencyChange={setOffersEmergency}
            onOffers24hChange={setOffers24h}
            onHomeVisitsChange={setHomeVisits}
          />
        ) : null}
        {step === 4 ? (
          <VetDocumentsStep
            crmvCardName={crmvCard?.name || (hasCrmvCard ? 'CRMV já enviado' : '')}
            declaredResponsibility={declaredResponsibility}
            acceptedTerms={acceptedTerms}
            errors={errors}
            onCrmvCardChange={setCrmvCard}
            onDeclaredResponsibilityChange={setDeclaredResponsibility}
            onAcceptedTermsChange={setAcceptedTerms}
          />
        ) : null}
        {errors.submit ? <p className="text-sm font-semibold text-[#B3261E]">{errors.submit}</p> : null}
      </RegistrationWizardLayout>
    </>
  )
}
