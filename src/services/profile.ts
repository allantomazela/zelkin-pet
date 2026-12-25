import { requireSupabase } from '@/lib/requireSupabase'

export interface PublicProfileInput {
  fullName: string
  bio: string
  avatarUrl: string
}

export async function saveOwnPublicProfile(userId: string, input: PublicProfileInput) {
  const { error } = await requireSupabase()
    .from('profiles')
    .update({
      full_name: input.fullName.trim(),
      bio: input.bio.trim(),
      avatar_url: input.avatarUrl,
    })
    .eq('id', userId)
  if (error) throw new Error(error.message)
}
