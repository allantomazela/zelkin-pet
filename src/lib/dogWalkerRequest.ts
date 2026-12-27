export const WALK_REQUEST_TIMEOUT_SECONDS = 45
export const WALK_REQUEST_SYNC_MS = 5 * 1000
export const WALK_COMPLETED_VISIBLE_MS = 2 * 60 * 60 * 1000

export type DogWalkRequestStatus =
  | 'pending'
  | 'accepted'
  | 'en_route'
  | 'in_progress'
  | 'completed'
  | 'declined'
  | 'cancelled'
  | 'expired'

export const OPEN_WALK_STATUSES: DogWalkRequestStatus[] = [
  'pending',
  'accepted',
  'en_route',
  'in_progress',
]

export const LIVE_WALK_STATUSES: DogWalkRequestStatus[] = ['accepted', 'en_route', 'in_progress']

export const WALK_CONTACT_STATUSES: DogWalkRequestStatus[] = [
  'accepted',
  'en_route',
  'in_progress',
  'completed',
]

export function isLiveWalkStatus(status: DogWalkRequestStatus) {
  return LIVE_WALK_STATUSES.includes(status)
}

export function canCancelWalkRequest(status: DogWalkRequestStatus) {
  return status === 'pending' || status === 'accepted' || status === 'en_route'
}

export function nextWalkAdvance(status: DogWalkRequestStatus) {
  if (status === 'accepted') return { status: 'en_route' as const, label: 'Estou a caminho' }
  if (status === 'en_route') return { status: 'in_progress' as const, label: 'Começar passeio' }
  if (status === 'in_progress') return { status: 'completed' as const, label: 'Concluir passeio' }
  return null
}

export function describeWalkRequestStatus(status: DogWalkRequestStatus) {
  if (status === 'pending') return 'Aguardando o dog walker'
  if (status === 'accepted') return 'Passeio aceito'
  if (status === 'en_route') return 'Dog walker a caminho'
  if (status === 'in_progress') return 'Passeio em andamento'
  if (status === 'completed') return 'Passeio concluído'
  if (status === 'cancelled') return 'Pedido cancelado'
  if (status === 'expired') return 'Nenhum dog walker aceitou agora'
  return 'Pedido recusado'
}

export function remainingOfferSeconds(expiresAt: string, now = Date.now()) {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 1000))
}

export function remainingSearchSeconds(createdAt: string, expiresAt: string, now = Date.now()) {
  const searchDeadline = new Date(createdAt).getTime() + WALK_REQUEST_TIMEOUT_SECONDS * 1000
  const offerDeadline = new Date(expiresAt).getTime()
  return Math.max(0, Math.ceil((Math.min(searchDeadline, offerDeadline) - now) / 1000))
}
