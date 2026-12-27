export function formatPetAge(birthDate?: string | null, fallbackAge = '') {
  if (!birthDate) return fallbackAge.trim() || 'Idade não informada'

  const birth = new Date(`${birthDate}T00:00:00`)
  if (Number.isNaN(birth.getTime())) return fallbackAge.trim() || 'Idade não informada'

  const now = new Date()
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  if (now.getDate() < birth.getDate()) months -= 1
  if (months < 0) return fallbackAge.trim() || 'Idade não informada'
  if (months < 1) return 'Menos de 1 mês'
  if (months < 12) return months === 1 ? '1 mês' : `${months} meses`

  const years = Math.floor(months / 12)
  const remainingMonths = months % 12
  const yearLabel = years === 1 ? '1 ano' : `${years} anos`
  if (remainingMonths === 0) return yearLabel
  const monthLabel = remainingMonths === 1 ? '1 mês' : `${remainingMonths} meses`
  return `${yearLabel} e ${monthLabel}`
}

export function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}
