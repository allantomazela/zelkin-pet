import type { AddressFormValue } from '@/components/registration/AddressFields'
import type { User } from '@/types'
import { canEditHostProfile, isHostProfileLocked, isTutorProfileLocked } from '@/lib/profileLocks'
import { saveOwnPublicProfile } from '@/services/profile'
import {
  saveHostRegistration,
  saveProfileDocument,
  saveTutorRegistration,
  submitHostRegistration,
  submitTutorRegistration,
  type RegistrationSubmitResult,
} from '@/services/registration'
import { uploadKycDocument, uploadPublicMedia } from '@/services/storage'

export interface SaveOwnProfileInput {
  user: User
  displayName: string
  bio: string
  avatarUrl: string
  avatarFile: File | null
  legalName: string
  cpf: string
  birthDate: string
  tutorAddress: AddressFormValue
  idDocumentType: 'rg' | 'cnh'
  idFront: File | null
  selfie: File | null
  acceptedTerms: boolean
  acceptedPrivacy: boolean
  declaredTruth: boolean
  hostAddress: AddressFormValue
  emergencyName: string
  emergencyPhone: string
  emergencyRelation: string
  houseRules: string
  declaredResponsibility: boolean
  pixKeyType: 'cpf' | 'email' | 'phone' | 'random'
  pixKey: string
  proof: File | null
  submitTutor: boolean
  submitHost: boolean
}

export interface SaveOwnProfileResult {
  avatarUrl: string
  tutorResult?: RegistrationSubmitResult
  hostResult?: RegistrationSubmitResult
}

export async function saveOwnProfile(input: SaveOwnProfileInput): Promise<SaveOwnProfileResult> {
  const avatarUrl = input.avatarFile
    ? await uploadPublicMedia('avatars', input.user.id, input.avatarFile)
    : input.avatarUrl

  await saveOwnPublicProfile(input.user.id, {
    fullName: input.displayName,
    bio: input.bio,
    avatarUrl,
  })

  // Documentos vão antes dos dados, pois uma alteração sensível pode bloquear o cadastro para análise.
  if (!isTutorProfileLocked(input.user)) {
    if (input.idFront) {
      const path = await uploadKycDocument(input.user.id, input.idFront)
      await saveProfileDocument(input.user.id, 'id_front', path)
    }
    if (input.selfie) {
      const path = await uploadKycDocument(input.user.id, input.selfie)
      await saveProfileDocument(input.user.id, 'selfie', path)
    }
    await saveTutorRegistration(input.user.id, {
      legalName: input.legalName,
      cpf: input.cpf,
      birthDate: input.birthDate,
      phone: input.tutorAddress.phone,
      cep: input.tutorAddress.cep,
      street: input.tutorAddress.street,
      addressNumber: input.tutorAddress.addressNumber,
      complement: input.tutorAddress.complement,
      neighborhood: input.tutorAddress.neighborhood,
      city: input.tutorAddress.city,
      state: input.tutorAddress.state,
      idDocumentType: input.idDocumentType,
      acceptedTerms: input.acceptedTerms,
      acceptedPrivacy: input.acceptedPrivacy,
      declaredTruth: input.declaredTruth,
    })
  }

  if (canEditHostProfile(input.user) && !isHostProfileLocked(input.user)) {
    if (input.proof) {
      const path = await uploadKycDocument(input.user.id, input.proof)
      await saveProfileDocument(input.user.id, 'proof_of_address', path)
    }
    await saveHostRegistration(input.user.id, {
      hostPhone: input.hostAddress.phone,
      hostCep: input.hostAddress.cep,
      hostStreet: input.hostAddress.street,
      hostAddressNumber: input.hostAddress.addressNumber,
      hostComplement: input.hostAddress.complement,
      hostNeighborhood: input.hostAddress.neighborhood,
      hostCity: input.hostAddress.city,
      hostState: input.hostAddress.state,
      emergencyName: input.emergencyName,
      emergencyPhone: input.emergencyPhone,
      emergencyRelation: input.emergencyRelation,
      houseRules: input.houseRules,
      pixKeyType: input.pixKeyType,
      pixKey: input.pixKey,
      declaredResponsibility: input.declaredResponsibility,
    })
  }

  const tutorResult =
    input.submitTutor && !input.user.isAdmin ? await submitTutorRegistration() : undefined
  const hostResult =
    input.submitHost &&
    !input.user.isAdmin &&
    (!tutorResult || tutorResult.status === 'approved')
      ? await submitHostRegistration()
      : undefined

  return { avatarUrl, tutorResult, hostResult }
}
