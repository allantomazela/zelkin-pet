export const SITE_ORIGIN = 'https://zelkinpet.com.br'

export const SITE_CONTACT = {
  email: '',
  whatsapp: '',
  legalName: '',
  cnpj: '',
  instagramUrl: '',
} as const

export function hasSiteContactDetails(): boolean {
  return Boolean(
    SITE_CONTACT.email || SITE_CONTACT.whatsapp || SITE_CONTACT.legalName || SITE_CONTACT.cnpj,
  )
}

export function getWhatsAppHref(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return ''
  // Telefones brasileiros são salvos só com DDD; o WhatsApp exige o código do país.
  const international = digits.length === 10 || digits.length === 11 ? `55${digits}` : digits
  return `https://wa.me/${international}`
}
