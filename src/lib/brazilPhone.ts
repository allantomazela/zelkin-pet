import { normalizeDigits } from '@/lib/cpf'

export function formatBrazilPhone(value: string) {
  const digits = normalizeDigits(value).slice(0, 11)
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2')
  }
  return digits.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2')
}

export function isValidBrazilPhone(value: string) {
  return /^[1-9]{2}9?\d{8}$/.test(normalizeDigits(value))
}
