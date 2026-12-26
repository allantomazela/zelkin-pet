import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { AddressFields, type AddressFormValue } from '@/components/registration/AddressFields'
import { RegistrationStatusNotice } from '@/components/registration/RegistrationStatusNotice'
import { RegistrationWizardLayout } from '@/components/registration/RegistrationWizardLayout'
import { WalkerConsentsStep } from '@/components/dogWalker/WalkerConsentsStep'
import { WalkerPracticeStep } from '@/components/dogWalker/WalkerPracticeStep'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { applyCepAddress } from '@/lib/applyCepAddress'
import { isWalkDuration, normalizeAcceptedSizes } from '@/lib/dogWalker'
import { canOperateAsWalker, needsTutorRegistration } from '@/lib/registrationAccess'
import { describeRegistrationFlags } from '@/lib/registrationFlags'
import { contactErrors, walkerPracticeErrors } from '@/lib/registrationRules'
import { loadOwnPrivateProfile } from '@/services/registration'
import { saveWalkerRegistration, submitWalkerRegistration } from '@/services/dogWalkers'
import type { PetSize } from '@/types'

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

export default function WalkerOnboardingPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { currentUser, refreshUser } = useData()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [legalName, setLegalName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [address, setAddress] = useState<AddressFormValue>(EMPTY_ADDRESS)
  const [bio, setBio] = useState('')
  const [acceptedSizes, setAcceptedSizes] = useState<PetSize[]>(['Pequeno', 'Médio', 'Grande'])
  const [maxDogs, setMaxDogs] = useState(1)
  const [durationMinutes, setDurationMinutes] = useState(30)
  const [availableWeekdays, setAvailableWeekdays] = useState(true)
  const [availableWeekends, setAvailableWeekends] = useState(false)
  const [offersPickup, setOffersPickup] = useState(true)
  const [declaredResponsibility, setDeclaredResponsibility] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadOwnPrivateProfile(currentUser.id)
      .then((profile) => {
        if (cancelled || !profile) return
        setLegalName(profile.legal_name || '')
        setWhatsapp(profile.walker_whatsapp ?? '')
        setAddress({
          phone: profile.walker_phone || profile.phone || '',
          cep: profile.walker_cep || profile.cep || '',
          street: profile.walker_street || profile.street || '',
          addressNumber: profile.walker_address_number || profile.address_number || '',
          complement: profile.walker_complement || profile.complement || '',
          neighborhood: profile.walker_neighborhood || profile.neighborhood || '',
          city: profile.walker_city || profile.city || '',
          state: profile.walker_state || profile.state || '',
        })
        setBio(profile.walker_bio ?? '')
        const sizes = normalizeAcceptedSizes(profile.walker_accepted_sizes)
        if (sizes.length > 0) setAcceptedSizes(sizes)
        setMaxDogs(profile.walker_max_dogs ?? 1)
        setDurationMinutes(isWalkDuration(profile.walker_duration_minutes) ? profile.walker_duration_minutes : 30)
        setAvailableWeekdays(profile.walker_weekdays ?? true)
        setAvailableWeekends(Boolean(profile.walker_weekends))
        setOffersPickup(profile.walker_offers_pickup ?? true)
        setDeclaredResponsibility(Boolean(profile.declared_walker_responsibility_at))
        setAcceptedTerms(Boolean(profile.accepted_walker_terms_at))
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar o cadastro de dog walker',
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

  if (needsTutorRegistration(currentUser)) return <Navigate to="/cadastro" replace />
  if (canOperateAsWalker(currentUser)) return <Navigate to="/dog-walker" replace />
  if (currentUser.walkerRegistrationStatus === 'pending_review') {
    return (
      <RegistrationStatusNotice
        title="Cadastro de dog walker em análise"
        description="Recebemos os dados do passeio. Alguns pontos precisam de conferência antes da publicação no diretório."
      />
    )
  }

  const persistWalker = () =>
    saveWalkerRegistration(currentUser.id, {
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
      acceptedSizes,
      maxDogs,
      durationMinutes,
      availableWeekdays,
      availableWeekends,
      offersPickup,
      declaredResponsibility,
      acceptedTerms,
    })

  const handleNext = async () => {
    setSubmitting(true)
    try {
      if (step === 1) {
        const nextErrors = contactErrors(address)
        if (whatsapp && contactErrors({ ...address, phone: whatsapp }).phone) {
          nextErrors.whatsapp = 'Informe um WhatsApp válido ou deixe em branco.'
        }
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistWalker()
        setStep(2)
        return
      }
      if (step === 2) {
        const nextErrors = walkerPracticeErrors({
          acceptedSizes,
          bio,
          maxDogs,
          durationMinutes,
          availableWeekdays,
          availableWeekends,
        })
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistWalker()
        setStep(3)
        return
      }

      const nextErrors: Record<string, string> = {}
      if (!declaredResponsibility || !acceptedTerms) {
        nextErrors.consents = 'Confirme a responsabilidade e aceite os termos.'
      }
      setErrors(nextErrors)
      if (Object.keys(nextErrors).length) return
      await persistWalker()
      const result = await submitWalkerRegistration()
      await refreshUser()
      if (result.status === 'approved') {
        toast({
          title: 'Cadastro aprovado',
          description: 'Seu perfil de dog walker já pode aparecer no diretório.',
        })
        navigate('/dog-walker', { replace: true })
        return
      }
      if (result.status === 'pending_review') {
        toast({
          title: 'Cadastro em análise',
          description: 'Alguns dados precisam de conferência antes da publicação.',
        })
        return
      }
      setErrors({ submit: describeRegistrationFlags(result.flags).join(' ') })
    } catch (error) {
      toast({
        title: 'Não foi possível salvar o cadastro de dog walker',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Carregando cadastro de dog walker...</p>
  }

  return (
    <>
      <PageMeta
        title="Cadastro de dog walker — Zelkin Pet"
        description="Cadastre-se como dog walker depois da validação completa da identidade."
      />
      <RegistrationWizardLayout
        title={['Contato e região', 'Como você passeia', 'Consentimentos'][step - 1]}
        description={
          [
            'Use o telefone e a região onde você atende. A identidade já foi validada no cadastro.',
            'Informe portes, disponibilidade e o formato do passeio.',
            'O sistema valida os dados e publica o perfil quando não houver inconsistência. O cadastro é gratuito.',
          ][step - 1]
        }
        step={step}
        totalSteps={3}
        onBack={step > 1 ? () => setStep(step - 1) : undefined}
        onNext={handleNext}
        nextLabel={step === 3 ? 'Enviar cadastro' : 'Continuar'}
        submitting={submitting}
      >
        {currentUser.walkerRegistrationStatus === 'rejected' ? (
          <p className="rounded-2xl bg-[#FDECEC] px-3 py-2 text-sm text-[#B3261E]">
            O cadastro de dog walker foi recusado. Corrija os dados e envie novamente.
          </p>
        ) : null}
        {step === 1 ? (
          <div className="space-y-4">
            <AddressFields
              value={address}
              errors={errors}
              phoneLabel="Telefone para acionamento"
              onChange={(patch) => setAddress((current) => ({ ...current, ...patch }))}
              onCepBlur={() => {
                void applyCepAddress(address.cep, (found) =>
                  setAddress((current) => ({ ...current, ...found })),
                )
              }}
            />
            <div>
              <label htmlFor="walkerWhatsapp" className="text-sm font-medium text-[#35124A]">
                WhatsApp (opcional)
              </label>
              <input
                id="walkerWhatsapp"
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={whatsapp}
                onChange={(event) => setWhatsapp(event.target.value)}
              />
              {errors.whatsapp ? <p className="mt-1 text-sm text-[#B3261E]">{errors.whatsapp}</p> : null}
            </div>
          </div>
        ) : null}
        {step === 2 ? (
          <WalkerPracticeStep
            acceptedSizes={acceptedSizes}
            maxDogs={maxDogs}
            durationMinutes={durationMinutes}
            availableWeekdays={availableWeekdays}
            availableWeekends={availableWeekends}
            offersPickup={offersPickup}
            bio={bio}
            errors={errors}
            onAcceptedSizesChange={setAcceptedSizes}
            onMaxDogsChange={setMaxDogs}
            onDurationMinutesChange={setDurationMinutes}
            onAvailableWeekdaysChange={setAvailableWeekdays}
            onAvailableWeekendsChange={setAvailableWeekends}
            onOffersPickupChange={setOffersPickup}
            onBioChange={setBio}
          />
        ) : null}
        {step === 3 ? (
          <WalkerConsentsStep
            legalName={legalName}
            declaredResponsibility={declaredResponsibility}
            acceptedTerms={acceptedTerms}
            errors={errors}
            onDeclaredResponsibilityChange={setDeclaredResponsibility}
            onAcceptedTermsChange={setAcceptedTerms}
          />
        ) : null}
        {errors.submit ? <p className="text-sm font-semibold text-[#B3261E]">{errors.submit}</p> : null}
      </RegistrationWizardLayout>
    </>
  )
}
