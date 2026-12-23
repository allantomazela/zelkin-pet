import { lookupCep } from '@/lib/viaCep'

export async function applyCepAddress(
  cep: string,
  apply: (address: { street: string; neighborhood: string; city: string; state: string }) => void,
) {
  const result = await lookupCep(cep)
  if (!result) return false
  apply({
    street: result.street,
    neighborhood: result.neighborhood,
    city: result.city,
    state: result.state,
  })
  return true
}
