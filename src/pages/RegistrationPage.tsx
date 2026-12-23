import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { AddressFields, type AddressFormValue } from '@/components/registration/AddressFields'
import { RegistrationStatusNotice } from '@/components/registration/RegistrationStatusNotice'
import { RegistrationWizardLayout } from '@/components/registration/RegistrationWizardLayout'
import { TutorConsentsStep } from '@/components/registration/TutorConsentsStep'
import { TutorDocumentsStep } from '@/components/registration/TutorDocumentsStep'
import { TutorIdentityStep } from '@/components/registration/TutorIdentityStep'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { applyCepAddress } from '@/lib/applyCepAddress'
import { describeRegistrationFlags } from '@/lib/registrationFlags'
import { contactErrors, identityErrors } from '@/lib/registrationRules'
import { uploadKycDocument } from '@/services/storage'
import {
  loadOwnDocuments,
  loadOwnPrivateProfile,
  saveProfileDocument,
  saveTutorRegistration,
  submitTutorRegistration,
} from '@/services/registration'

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

export default function RegistrationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()
  const { currentUser, refreshUser } = useData()
  const from = (location.state as { from?: string } | null)?.from
  const redirectTo = from?.startsWith('/') && !from.startsWith('//') ? from : '/'

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [legalName, setLegalName] = useState('')
  const [cpf, setCpf] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [address, setAddress] = useState<AddressFormValue>(EMPTY_ADDRESS)
  const [idDocumentType, setIdDocumentType] = useState<'rg' | 'cnh'>('rg')
  const [idFront, setIdFront] = useState<File | null>(null)
  const [selfie, setSelfie] = useState<File | null>(null)
  const [existingDocs, setExistingDocs] = useState<string[]>([])
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [declaredTruth, setDeclaredTruth] = useState(false)

  useEffect(() => {
    if (currentUser.isAdmin) {
      navigate('/', { replace: true })
      return
    }
    if (currentUser.tutorRegistrationStatus === 'approved') {
      navigate(redirectTo, { replace: true })
      return
    }

    let cancelled = false
    Promise.all([loadOwnPrivateProfile(currentUser.id), loadOwnDocuments(currentUser.id)])
      .then(([profile, documents]) => {
        if (cancelled || !profile) return
        setLegalName(profile.legal_name ?? '')
        setCpf(profile.cpf ?? '')
        setBirthDate(profile.birth_date ?? '')
        setAddress({
          phone: profile.phone ?? '',
          cep: profile.cep ?? '',
          street: profile.street ?? '',
          addressNumber: profile.address_number ?? '',
          complement: profile.complement ?? '',
          neighborhood: profile.neighborhood ?? '',
          city: profile.city ?? '',
          state: profile.state ?? '',
        })
        if (profile.id_document_type === 'cnh' || profile.id_document_type === 'rg') {
          setIdDocumentType(profile.id_document_type)
        }
        setAcceptedTerms(Boolean(profile.accepted_terms_at))
        setAcceptedPrivacy(Boolean(profile.accepted_privacy_at))
        setDeclaredTruth(Boolean(profile.declared_truth_at))
        setExistingDocs(documents.map((item) => item.kind))
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar o cadastro',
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
  }, [currentUser.id, currentUser.isAdmin, currentUser.tutorRegistrationStatus, navigate, redirectTo, toast])

  const persistTutor = () =>
    saveTutorRegistration(currentUser.id, {
      legalName,
      cpf,
      birthDate,
      phone: address.phone,
      cep: address.cep,
      street: address.street,
      addressNumber: address.addressNumber,
      complement: address.complement,
      neighborhood: address.neighborhood,
      city: address.city,
      state: address.state,
      idDocumentType,
      acceptedTerms,
      acceptedPrivacy,
      declaredTruth,
    })

  const handleNext = async () => {
    setSubmitting(true)
    try {
      if (step === 1) {
        const nextErrors = identityErrors({ legalName, cpf, birthDate })
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistTutor()
        setStep(2)
        return
      }
      if (step === 2) {
        const nextErrors = contactErrors(address)
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistTutor()
        setStep(3)
        return
      }
      if (step === 3) {
        const nextErrors: Record<string, string> = {}
        if (!idFront && !existingDocs.includes('id_front')) nextErrors.idFront = 'Envie a foto do documento.'
        if (!selfie && !existingDocs.includes('selfie')) nextErrors.selfie = 'Envie a selfie com o documento.'
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistTutor()
        if (idFront) {
          const path = await uploadKycDocument(currentUser.id, idFront)
          await saveProfileDocument(currentUser.id, 'id_front', path)
        }
        if (selfie) {
          const path = await uploadKycDocument(currentUser.id, selfie)
          await saveProfileDocument(currentUser.id, 'selfie', path)
        }
        setExistingDocs((current) => Array.from(new Set([...current, 'id_front', 'selfie'])))
        setStep(4)
        return
      }

      if (!acceptedTerms || !acceptedPrivacy || !declaredTruth) {
        setErrors({ consents: 'Aceite os três itens para concluir o cadastro.' })
        return
      }
      await persistTutor()
      const result = await submitTutorRegistration()
      await refreshUser()
      if (result.status === 'approved') {
        toast({ title: 'Cadastro aprovado', description: 'Você já pode reservar e cadastrar pets.' })
        navigate(redirectTo, { replace: true })
        return
      }
      if (result.status === 'pending_review') {
        toast({
          title: 'Cadastro em análise',
          description: 'Alguns dados precisam de conferência da equipe antes da liberação.',
        })
        return
      }
      setErrors({ submit: describeRegistrationFlags(result.flags).join(' ') })
    } catch (error) {
      toast({
        title: 'Não foi possível salvar o cadastro',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (currentUser.tutorRegistrationStatus === 'pending_review') {
    return (
      <RegistrationStatusNotice
        title="Cadastro em análise"
        description="Recebemos seus dados. A equipe vai conferir o cadastro antes de liberar reservas e anúncios."
      />
    )
  }

  if (loading) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Carregando seu cadastro...</p>
  }

  const titles = [
    'Identidade do tutor',
    'Contato e endereço',
    'Documentos de identidade',
    'Consentimentos',
  ]
  const descriptions = [
    'Informe os dados legais exatamente como estão no documento.',
    'O telefone e o endereço completo são usados para segurança e contato.',
    'Os arquivos ficam em área privada e só a administração pode revisá-los.',
    'O cadastro só é enviado depois destes aceites.',
  ]

  return (
    <>
      <PageMeta
        title="Completar cadastro — Zelkin Pet"
        description="Complete o cadastro de tutor com identidade, endereço, documentos e consentimentos."
      />
      <RegistrationWizardLayout
        title={titles[step - 1]}
        description={descriptions[step - 1]}
        step={step}
        totalSteps={4}
        onBack={step > 1 ? () => setStep(step - 1) : undefined}
        onNext={handleNext}
        nextLabel={step === 4 ? 'Enviar cadastro' : 'Continuar'}
        submitting={submitting}
      >
        {currentUser.tutorRegistrationStatus === 'rejected' ? (
          <p className="rounded-2xl bg-[#FDECEC] px-3 py-2 text-sm text-[#B3261E]">
            O cadastro anterior foi recusado. Corrija os dados e envie novamente.
          </p>
        ) : null}
        {step === 1 ? (
          <TutorIdentityStep
            legalName={legalName}
            cpf={cpf}
            birthDate={birthDate}
            errors={errors}
            onLegalNameChange={setLegalName}
            onCpfChange={setCpf}
            onBirthDateChange={setBirthDate}
          />
        ) : null}
        {step === 2 ? (
          <AddressFields
            value={address}
            errors={errors}
            onChange={(patch) => setAddress((current) => ({ ...current, ...patch }))}
            onCepBlur={() => {
              void applyCepAddress(address.cep, (found) =>
                setAddress((current) => ({ ...current, ...found })),
              )
            }}
          />
        ) : null}
        {step === 3 ? (
          <TutorDocumentsStep
            idDocumentType={idDocumentType}
            idFrontName={idFront?.name || (existingDocs.includes('id_front') ? 'Documento já enviado' : '')}
            selfieName={selfie?.name || (existingDocs.includes('selfie') ? 'Selfie já enviada' : '')}
            errors={errors}
            onTypeChange={setIdDocumentType}
            onIdFrontChange={setIdFront}
            onSelfieChange={setSelfie}
          />
        ) : null}
        {step === 4 ? (
          <TutorConsentsStep
            acceptedTerms={acceptedTerms}
            acceptedPrivacy={acceptedPrivacy}
            declaredTruth={declaredTruth}
            errors={errors}
            onAcceptedTermsChange={setAcceptedTerms}
            onAcceptedPrivacyChange={setAcceptedPrivacy}
            onDeclaredTruthChange={setDeclaredTruth}
          />
        ) : null}
        {errors.submit ? <p className="text-sm font-semibold text-[#B3261E]">{errors.submit}</p> : null}
      </RegistrationWizardLayout>
    </>
  )
}
