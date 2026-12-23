import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { AddressFields, type AddressFormValue } from '@/components/registration/AddressFields'
import { HostPixStep } from '@/components/registration/HostPixStep'
import { HostRulesStep } from '@/components/registration/HostRulesStep'
import { RegistrationStatusNotice } from '@/components/registration/RegistrationStatusNotice'
import { RegistrationWizardLayout } from '@/components/registration/RegistrationWizardLayout'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { applyCepAddress } from '@/lib/applyCepAddress'
import { canOperateAsHost, needsTutorRegistration } from '@/lib/registrationAccess'
import { describeRegistrationFlags } from '@/lib/registrationFlags'
import { contactErrors, hostRulesErrors, isValidPixKey } from '@/lib/registrationRules'
import { uploadKycDocument } from '@/services/storage'
import {
  loadOwnDocuments,
  loadOwnPrivateProfile,
  saveHostRegistration,
  saveProfileDocument,
  submitHostRegistration,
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

export default function HostOnboardingPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { currentUser, refreshUser } = useData()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [address, setAddress] = useState<AddressFormValue>(EMPTY_ADDRESS)
  const [emergencyName, setEmergencyName] = useState('')
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [emergencyRelation, setEmergencyRelation] = useState('')
  const [houseRules, setHouseRules] = useState('')
  const [declaredResponsibility, setDeclaredResponsibility] = useState(false)
  const [pixKeyType, setPixKeyType] = useState<'cpf' | 'email' | 'phone' | 'random'>('cpf')
  const [pixKey, setPixKey] = useState('')
  const [proof, setProof] = useState<File | null>(null)
  const [hasProof, setHasProof] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([loadOwnPrivateProfile(currentUser.id), loadOwnDocuments(currentUser.id)])
      .then(([profile, documents]) => {
        if (cancelled || !profile) return
        setAddress({
          phone: profile.host_phone ?? '',
          cep: profile.host_cep ?? '',
          street: profile.host_street ?? '',
          addressNumber: profile.host_address_number ?? '',
          complement: profile.host_complement ?? '',
          neighborhood: profile.host_neighborhood ?? '',
          city: profile.host_city ?? '',
          state: profile.host_state ?? '',
        })
        setEmergencyName(profile.host_emergency_name ?? '')
        setEmergencyPhone(profile.host_emergency_phone ?? '')
        setEmergencyRelation(profile.host_emergency_relation ?? '')
        setHouseRules(profile.house_rules ?? '')
        setDeclaredResponsibility(Boolean(profile.declared_host_responsibility_at))
        if (['cpf', 'email', 'phone', 'random'].includes(profile.pix_key_type ?? '')) {
          setPixKeyType(profile.pix_key_type)
        }
        setPixKey(profile.pix_key ?? '')
        setHasProof(documents.some((item) => item.kind === 'proof_of_address'))
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar o cadastro de anfitrião',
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
  if (canOperateAsHost(currentUser)) return <Navigate to="/host" replace />
  if (currentUser.hostRegistrationStatus === 'pending_review') {
    return (
      <RegistrationStatusNotice
        title="Anúncio em análise"
        description="Recebemos o cadastro de anfitrião. A equipe vai conferir os dados antes de liberar o painel."
      />
    )
  }

  const persistHost = () =>
    saveHostRegistration(currentUser.id, {
      hostPhone: address.phone,
      hostCep: address.cep,
      hostStreet: address.street,
      hostAddressNumber: address.addressNumber,
      hostComplement: address.complement,
      hostNeighborhood: address.neighborhood,
      hostCity: address.city,
      hostState: address.state,
      emergencyName,
      emergencyPhone,
      emergencyRelation,
      houseRules,
      pixKeyType,
      pixKey,
      declaredResponsibility,
    })

  const handleNext = async () => {
    setSubmitting(true)
    try {
      if (step === 1) {
        const nextErrors = contactErrors(address)
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistHost()
        setStep(2)
        return
      }
      if (step === 2) {
        const nextErrors = hostRulesErrors({
          emergencyName,
          emergencyPhone,
          emergencyRelation,
          houseRules,
          declaredResponsibility,
        })
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return
        await persistHost()
        setStep(3)
        return
      }

      const nextErrors: Record<string, string> = {}
      if (!proof && !hasProof) nextErrors.proof = 'Envie o comprovante de endereço.'
      if (!isValidPixKey(pixKeyType, pixKey)) nextErrors.pixKey = 'Informe uma chave Pix válida.'
      setErrors(nextErrors)
      if (Object.keys(nextErrors).length) return
      await persistHost()
      if (proof) {
        const path = await uploadKycDocument(currentUser.id, proof)
        await saveProfileDocument(currentUser.id, 'proof_of_address', path)
      }
      const result = await submitHostRegistration()
      await refreshUser()
      if (result.status === 'approved') {
        toast({ title: 'Anfitrião aprovado', description: 'Você já pode publicar anúncios.' })
        navigate('/host', { replace: true })
        return
      }
      if (result.status === 'pending_review') {
        toast({ title: 'Cadastro em análise', description: 'A equipe vai conferir os dados do anfitrião.' })
        return
      }
      setErrors({ submit: describeRegistrationFlags(result.flags).join(' ') })
    } catch (error) {
      toast({
        title: 'Não foi possível salvar o cadastro de anfitrião',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Carregando cadastro de anfitrião...</p>
  }

  return (
    <>
      <PageMeta
        title="Cadastro de anfitrião — Zelkin Pet"
        description="Complete endereço, regras, documentos e Pix para anunciar no Zelkin Pet."
      />
      <RegistrationWizardLayout
        title={['Onde o pet será recebido', 'Emergência e regras', 'Comprovante e Pix'][step - 1]}
        description={
          [
            'Informe telefone e endereço completos do local da hospedagem.',
            'Esses dados protegem o pet e o tutor em caso de imprevisto.',
            'O comprovante e a chave Pix ficam em área privada.',
          ][step - 1]
        }
        step={step}
        totalSteps={3}
        onBack={step > 1 ? () => setStep(step - 1) : undefined}
        onNext={handleNext}
        nextLabel={step === 3 ? 'Enviar cadastro' : 'Continuar'}
        submitting={submitting}
      >
        {currentUser.hostRegistrationStatus === 'rejected' ? (
          <p className="rounded-2xl bg-[#FDECEC] px-3 py-2 text-sm text-[#B3261E]">
            O cadastro de anfitrião foi recusado. Corrija os dados e envie novamente.
          </p>
        ) : null}
        {step === 1 ? (
          <AddressFields
            value={address}
            errors={errors}
            phoneLabel="Telefone do anfitrião"
            onChange={(patch) => setAddress((current) => ({ ...current, ...patch }))}
            onCepBlur={() => {
              void applyCepAddress(address.cep, (found) =>
                setAddress((current) => ({ ...current, ...found })),
              )
            }}
          />
        ) : null}
        {step === 2 ? (
          <HostRulesStep
            emergencyName={emergencyName}
            emergencyPhone={emergencyPhone}
            emergencyRelation={emergencyRelation}
            houseRules={houseRules}
            declaredResponsibility={declaredResponsibility}
            errors={errors}
            onChange={(patch) => {
              if (typeof patch.emergencyName === 'string') setEmergencyName(patch.emergencyName)
              if (typeof patch.emergencyPhone === 'string') setEmergencyPhone(patch.emergencyPhone)
              if (typeof patch.emergencyRelation === 'string') setEmergencyRelation(patch.emergencyRelation)
              if (typeof patch.houseRules === 'string') setHouseRules(patch.houseRules)
              if (typeof patch.declaredResponsibility === 'boolean') {
                setDeclaredResponsibility(patch.declaredResponsibility)
              }
            }}
          />
        ) : null}
        {step === 3 ? (
          <HostPixStep
            pixKeyType={pixKeyType}
            pixKey={pixKey}
            proofName={proof?.name || (hasProof ? 'Comprovante já enviado' : '')}
            errors={errors}
            onTypeChange={setPixKeyType}
            onPixKeyChange={setPixKey}
            onProofChange={setProof}
          />
        ) : null}
        {errors.submit ? <p className="text-sm font-semibold text-[#B3261E]">{errors.submit}</p> : null}
      </RegistrationWizardLayout>
    </>
  )
}
