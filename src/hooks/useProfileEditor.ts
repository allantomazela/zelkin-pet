import { useEffect, useState } from 'react'
import type { AddressFormValue } from '@/components/registration/AddressFields'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import { applyCepAddress } from '@/lib/applyCepAddress'
import { EMPTY_ADDRESS } from '@/lib/emptyAddress'
import { mapPrivateProfileToForm } from '@/lib/profileFormState'
import { canEditHostProfile, isHostProfileLocked, isTutorProfileLocked } from '@/lib/profileLocks'
import {
  hostProfileErrors,
  isTutorReadyToSubmit,
  publicProfileErrors,
  tutorDraftErrors,
  tutorProfileErrors,
} from '@/lib/profileValidation'
import { describeRegistrationFlags } from '@/lib/registrationFlags'
import { saveOwnProfile } from '@/lib/saveOwnProfile'
import { loadOwnDocuments, loadOwnPrivateProfile } from '@/services/registration'

export function useProfileEditor() {
  const { currentUser, refreshUser } = useData()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [hostErrors, setHostErrors] = useState<Record<string, string>>({})
  const [displayName, setDisplayName] = useState(currentUser.name)
  const [bio, setBio] = useState(currentUser.bio)
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatar)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState(currentUser.avatar)
  const [legalName, setLegalName] = useState('')
  const [cpf, setCpf] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [tutorAddress, setTutorAddress] = useState<AddressFormValue>(EMPTY_ADDRESS)
  const [idDocumentType, setIdDocumentType] = useState<'rg' | 'cnh'>('rg')
  const [idFront, setIdFront] = useState<File | null>(null)
  const [selfie, setSelfie] = useState<File | null>(null)
  const [existingDocs, setExistingDocs] = useState<string[]>([])
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [declaredTruth, setDeclaredTruth] = useState(false)
  const [hostAddress, setHostAddress] = useState<AddressFormValue>(EMPTY_ADDRESS)
  const [emergencyName, setEmergencyName] = useState('')
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [emergencyRelation, setEmergencyRelation] = useState('')
  const [houseRules, setHouseRules] = useState('')
  const [declaredResponsibility, setDeclaredResponsibility] = useState(false)
  const [pixKeyType, setPixKeyType] = useState<'cpf' | 'email' | 'phone' | 'random'>('cpf')
  const [pixKey, setPixKey] = useState('')
  const [proof, setProof] = useState<File | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([loadOwnPrivateProfile(currentUser.id), loadOwnDocuments(currentUser.id)])
      .then(([profile, documents]) => {
        if (cancelled) return
        const loaded = mapPrivateProfileToForm(profile)
        if (loaded) {
          setLegalName(loaded.legalName)
          setCpf(loaded.cpf)
          setBirthDate(loaded.birthDate)
          setTutorAddress(loaded.tutorAddress)
          setIdDocumentType(loaded.idDocumentType)
          setAcceptedTerms(loaded.acceptedTerms)
          setAcceptedPrivacy(loaded.acceptedPrivacy)
          setDeclaredTruth(loaded.declaredTruth)
          setHostAddress(loaded.hostAddress)
          setEmergencyName(loaded.emergencyName)
          setEmergencyPhone(loaded.emergencyPhone)
          setEmergencyRelation(loaded.emergencyRelation)
          setHouseRules(loaded.houseRules)
          setDeclaredResponsibility(loaded.declaredResponsibility)
          setPixKeyType(loaded.pixKeyType)
          setPixKey(loaded.pixKey)
        }
        setExistingDocs(documents.map((item) => item.kind))
      })
      .catch((error: unknown) => {
        toast({
          title: 'Não foi possível carregar o perfil completo',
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

  const handleAvatarChange = (file: File | null) => {
    setAvatarFile(file)
    setAvatarPreview(file ? URL.createObjectURL(file) : avatarUrl)
  }

  const handleSave = async () => {
    const nextErrors = publicProfileErrors(displayName, bio)
    const tutorLocked = isTutorProfileLocked(currentUser)
    const hostStarted = canEditHostProfile(currentUser)
    const hostLocked = isHostProfileLocked(currentUser)
    const tutorCompleteErrors = tutorLocked
      ? {}
      : tutorProfileErrors({
          legalName,
          cpf,
          birthDate,
          address: tutorAddress,
          hasIdFront: Boolean(idFront) || existingDocs.includes('id_front'),
          hasSelfie: Boolean(selfie) || existingDocs.includes('selfie'),
          acceptedTerms,
          acceptedPrivacy,
          declaredTruth,
        })
    const draftErrors = tutorLocked ? {} : tutorDraftErrors({ legalName, cpf, birthDate })
    const nextHostErrors =
      hostStarted && !hostLocked
        ? hostProfileErrors({
            address: hostAddress,
            emergencyName,
            emergencyPhone,
            emergencyRelation,
            houseRules,
            declaredResponsibility,
            pixKeyType,
            pixKey,
            hasProof: Boolean(proof) || existingDocs.includes('proof_of_address'),
          })
        : {}

    const requireFullTutor = currentUser.tutorRegistrationStatus === 'approved' && !currentUser.isAdmin
    const requireFullHost = currentUser.hostRegistrationStatus === 'approved' && !currentUser.isAdmin
    Object.assign(nextErrors, requireFullTutor ? tutorCompleteErrors : draftErrors)
    setErrors(nextErrors)
    setHostErrors(requireFullHost || isTutorReadyToSubmit(nextHostErrors) ? nextHostErrors : {})
    if (Object.keys(nextErrors).length) return
    if (requireFullHost && Object.keys(nextHostErrors).length) {
      setHostErrors(nextHostErrors)
      return
    }

    setSaving(true)
    try {
      const tutorReady = !tutorLocked && isTutorReadyToSubmit(tutorCompleteErrors)
      const hostReady = hostStarted && !hostLocked && isTutorReadyToSubmit(nextHostErrors)
      const result = await saveOwnProfile({
        user: currentUser,
        displayName,
        bio,
        avatarUrl,
        avatarFile,
        legalName,
        cpf,
        birthDate,
        tutorAddress,
        idDocumentType,
        idFront,
        selfie,
        acceptedTerms,
        acceptedPrivacy,
        declaredTruth,
        hostAddress,
        emergencyName,
        emergencyPhone,
        emergencyRelation,
        houseRules,
        declaredResponsibility,
        pixKeyType,
        pixKey,
        proof,
        submitTutor: tutorReady,
        submitHost: hostReady,
      })
      setAvatarUrl(result.avatarUrl)
      setAvatarFile(null)
      setExistingDocs((current) =>
        Array.from(
          new Set([
            ...current,
            ...(idFront ? ['id_front'] : []),
            ...(selfie ? ['selfie'] : []),
            ...(proof ? ['proof_of_address'] : []),
          ]),
        ),
      )
      setIdFront(null)
      setSelfie(null)
      setProof(null)
      await refreshUser()

      if (result.tutorResult?.status === 'incomplete' || result.hostResult?.status === 'incomplete') {
        const flags = [...(result.tutorResult?.flags ?? []), ...(result.hostResult?.flags ?? [])]
        toast({
          title: 'Perfil salvo, mas o cadastro ainda precisa de correção',
          description: describeRegistrationFlags(flags).join(' '),
          variant: 'destructive',
        })
        return
      }
      if (result.tutorResult?.status === 'pending_review' || result.hostResult?.status === 'pending_review') {
        toast({
          title: 'Perfil atualizado e enviado para análise',
          description: 'Alguns dados precisam de conferência da equipe antes da liberação.',
        })
        return
      }
      toast({
        title: 'Perfil atualizado',
        description: tutorReady || hostReady
          ? 'Os dados foram salvos e revalidados.'
          : 'Os dados públicos foram salvos. Complete o cadastro para liberar reservas e anúncios.',
      })
    } catch (error) {
      toast({
        title: 'Não foi possível salvar o perfil',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  return {
    loading,
    saving,
    errors,
    hostErrors,
    displayName,
    bio,
    avatarPreview,
    legalName,
    cpf,
    birthDate,
    tutorAddress,
    idDocumentType,
    idFrontName: idFront?.name || (existingDocs.includes('id_front') ? 'Documento já enviado' : ''),
    selfieName: selfie?.name || (existingDocs.includes('selfie') ? 'Selfie já enviada' : ''),
    acceptedTerms,
    acceptedPrivacy,
    declaredTruth,
    hostAddress,
    emergencyName,
    emergencyPhone,
    emergencyRelation,
    houseRules,
    declaredResponsibility,
    pixKeyType,
    pixKey,
    proofName: proof?.name || (existingDocs.includes('proof_of_address') ? 'Comprovante já enviado' : ''),
    setDisplayName,
    setBio,
    setLegalName,
    setCpf,
    setBirthDate,
    setIdDocumentType,
    setIdFront,
    setSelfie,
    setAcceptedTerms,
    setAcceptedPrivacy,
    setDeclaredTruth,
    setEmergencyName,
    setEmergencyPhone,
    setEmergencyRelation,
    setHouseRules,
    setDeclaredResponsibility,
    setPixKeyType,
    setPixKey,
    setProof,
    handleAvatarChange,
    handleSave,
    onTutorAddressChange: (patch: Partial<AddressFormValue>) =>
      setTutorAddress((current) => ({ ...current, ...patch })),
    onHostAddressChange: (patch: Partial<AddressFormValue>) =>
      setHostAddress((current) => ({ ...current, ...patch })),
    onTutorCepBlur: () => {
      void applyCepAddress(tutorAddress.cep, (found) =>
        setTutorAddress((current) => ({ ...current, ...found })),
      )
    },
    onHostCepBlur: () => {
      void applyCepAddress(hostAddress.cep, (found) =>
        setHostAddress((current) => ({ ...current, ...found })),
      )
    },
    onHostRulesChange: (patch: Record<string, string | boolean>) => {
      if (typeof patch.emergencyName === 'string') setEmergencyName(patch.emergencyName)
      if (typeof patch.emergencyPhone === 'string') setEmergencyPhone(patch.emergencyPhone)
      if (typeof patch.emergencyRelation === 'string') setEmergencyRelation(patch.emergencyRelation)
      if (typeof patch.houseRules === 'string') setHouseRules(patch.houseRules)
      if (typeof patch.declaredResponsibility === 'boolean') {
        setDeclaredResponsibility(patch.declaredResponsibility)
      }
    },
  }
}
