import { requireSupabase } from '@/lib/requireSupabase'

const MAX_FILE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_DOC_TYPES = [...ALLOWED_IMAGE_TYPES, 'application/pdf']

export async function uploadPublicMedia(
  bucket: 'avatars' | 'pet-photos' | 'listing-photos' | 'stay-photos',
  userId: string,
  file: File,
) {
  assertFile(file, ALLOWED_IMAGE_TYPES)
  const path = buildObjectPath(userId, file.name)
  const client = requireSupabase()
  const { error } = await client.storage.from(bucket).upload(path, file, { upsert: false })
  if (error) throw new Error(error.message)
  const { data } = client.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

export async function uploadPrivateDocument(userId: string, file: File) {
  return uploadPrivateFile('vaccine-cards', userId, file)
}

export async function createVaccineCardSignedUrl(path: string) {
  const { data, error } = await requireSupabase()
    .storage.from('vaccine-cards')
    .createSignedUrl(path, 120)
  if (error) throw new Error(error.message)
  return data.signedUrl
}

export async function uploadKycDocument(userId: string, file: File) {
  return uploadPrivateFile('kyc-documents', userId, file)
}

async function uploadPrivateFile(
  bucket: 'vaccine-cards' | 'kyc-documents',
  userId: string,
  file: File,
) {
  assertFile(file, ALLOWED_DOC_TYPES)
  const path = buildObjectPath(userId, file.name)
  const { error } = await requireSupabase().storage.from(bucket).upload(path, file, { upsert: false })
  if (error) throw new Error(error.message)
  return path
}

function assertFile(file: File, allowedTypes: string[]) {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('O arquivo deve ter no máximo 5MB.')
  }
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Formato inválido. Envie JPG, PNG, WEBP ou PDF.')
  }
}

function buildObjectPath(userId: string, fileName: string) {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
  return `${userId}/${crypto.randomUUID()}-${safeName}`
}
