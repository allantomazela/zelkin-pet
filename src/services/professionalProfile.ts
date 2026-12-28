import { registrationError } from '@/lib/registrationFlags'
import { requireSupabase } from '@/lib/requireSupabase'
import {
  buildWalkerRegistrationPayload,
  saveWalkerRegistration,
  submitWalkerRegistration,
  type WalkerRegistrationInput,
} from '@/services/dogWalkers'
import { saveProfileDocument, type RegistrationSubmitResult } from '@/services/registration'
import { uploadKycDocument } from '@/services/storage'
import {
  buildVetRegistrationPayload,
  saveVetRegistration,
  submitVetRegistration,
  type VetRegistrationInput,
} from '@/services/veterinarians'

export async function saveVetProfile(
  userId: string,
  approved: boolean,
  input: VetRegistrationInput,
  crmvCard: File | null,
): Promise<RegistrationSubmitResult> {
  const crmvPath = crmvCard ? await uploadKycDocument(userId, crmvCard) : null
  if (approved) {
    return callProfileUpdate('update_own_vet_profile', {
      p_data: buildVetRegistrationPayload(input),
      p_crmv_path: crmvPath,
    })
  }
  await saveVetRegistration(userId, input)
  if (crmvPath) await saveProfileDocument(userId, 'crmv_card', crmvPath)
  return submitVetRegistration()
}

export async function saveWalkerProfile(
  userId: string,
  approved: boolean,
  input: WalkerRegistrationInput,
): Promise<RegistrationSubmitResult> {
  if (approved) {
    return callProfileUpdate('update_own_walker_profile', {
      p_data: buildWalkerRegistrationPayload(input),
    })
  }
  await saveWalkerRegistration(userId, input)
  return submitWalkerRegistration()
}

async function callProfileUpdate(name: string, params: Record<string, unknown>) {
  const { data, error } = await requireSupabase().rpc(name, params)
  if (error) {
    if (error.code === '23505') throw new Error('Este CRMV já está em outro cadastro.')
    throw registrationError(error)
  }
  return data as RegistrationSubmitResult
}
