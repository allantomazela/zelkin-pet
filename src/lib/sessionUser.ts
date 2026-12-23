import type { Session } from '@supabase/supabase-js'
import { GUEST_USER } from '@/lib/guestUser'
import type { User } from '@/types'

export function buildSessionFallbackUser(session: Session): User {
  const email = session.user.email ?? ''
  const metadataName =
    typeof session.user.user_metadata?.full_name === 'string'
      ? session.user.user_metadata.full_name.trim()
      : ''

  return {
    ...GUEST_USER,
    id: session.user.id,
    name: metadataName || email || 'Conta',
    email,
  }
}
