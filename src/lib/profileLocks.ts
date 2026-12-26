import type { User } from '@/types'

export function isTutorProfileLocked(user: User) {
  return !user.isAdmin && user.tutorRegistrationStatus === 'pending_review'
}

export function isHostProfileLocked(user: User) {
  return !user.isAdmin && user.hostRegistrationStatus === 'pending_review'
}

export function canEditHostProfile(user: User) {
  if (user.isAdmin) return true
  return user.hostRegistrationStatus !== 'not_started' && user.hostRegistrationStatus !== undefined
}

export function isVetProfileLocked(user: User) {
  return !user.isAdmin && user.vetRegistrationStatus === 'pending_review'
}

export function isWalkerProfileLocked(user: User) {
  return !user.isAdmin && user.walkerRegistrationStatus === 'pending_review'
}

export function profilePersonaLabel(user: User) {
  if (user.isAdmin) return 'Administrador'
  if (user.walkerRegistrationStatus === 'approved' && !(user.canHost && user.hostRegistrationStatus === 'approved')) {
    return 'Dog walker'
  }
  if (user.vetRegistrationStatus === 'approved' && !(user.canHost && user.hostRegistrationStatus === 'approved')) {
    return 'Veterinário'
  }
  if (user.canHost && user.hostRegistrationStatus === 'approved') return 'Anfitrião'
  return 'Tutor'
}

export function registrationStatusLabel(status?: string) {
  if (status === 'approved') return 'Aprovado'
  if (status === 'pending_review') return 'Em análise'
  if (status === 'rejected') return 'Recusado'
  if (status === 'not_started') return 'Não iniciado'
  return 'Incompleto'
}
