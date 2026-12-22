export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})/g, '$1 ').trim()
}

export function formatCardExpiry(value: string): string {
  let digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length >= 2) {
    digits = `${digits.slice(0, 2)}/${digits.slice(2)}`
  }
  return digits
}

export function formatCardCvv(value: string): string {
  return value.replace(/\D/g, '').slice(0, 4)
}
