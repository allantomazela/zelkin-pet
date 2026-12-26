import type { User } from '@/types'

export function isTutorRegistrationApproved(user: User) {
  return Boolean(user.isAdmin) || user.tutorRegistrationStatus === 'approved'
}

export function needsTutorRegistration(user: User) {
  return Boolean(user.id) && !user.isAdmin && user.tutorRegistrationStatus !== 'approved'
}

export function canStartHostOnboarding(user: User) {
  return isTutorRegistrationApproved(user) && user.hostRegistrationStatus !== 'pending_review'
}

export function canOperateAsHost(user: User) {
  if (user.isAdmin) return Boolean(user.canHost)
  return Boolean(user.canHost) && user.hostRegistrationStatus === 'approved'
}

export function canOperateAsVet(user: User) {
  return user.vetRegistrationStatus === 'approved'
}

export function needsVetRegistration(user: User) {
  return Boolean(user.id) && user.vetRegistrationStatus !== 'approved'
}

export function canStartWalkerOnboarding(user: User) {
  return isTutorRegistrationApproved(user) && user.walkerRegistrationStatus !== 'pending_review'
}

export function canOperateAsWalker(user: User) {
  return user.walkerRegistrationStatus === 'approved'
}
