export function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(base: Date, days: number): Date {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  return next
}

export function todayIso(): string {
  return toIsoDate(new Date())
}

export function defaultCheckInIso(): string {
  return toIsoDate(addDays(new Date(), 7))
}

export function defaultCheckOutIso(): string {
  return toIsoDate(addDays(new Date(), 10))
}

export function eachDateInRange(checkIn: string, checkOut: string): string[] {
  const dates: string[] = []
  const current = new Date(`${checkIn}T00:00:00`)
  const end = new Date(`${checkOut}T00:00:00`)

  while (current < end) {
    dates.push(toIsoDate(current))
    current.setDate(current.getDate() + 1)
  }

  return dates
}

export function formatBrDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

export function isoFromToday(offsetDays: number): string {
  return toIsoDate(addDays(new Date(), offsetDays))
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`)
  const end = new Date(`${checkOut}T00:00:00`)
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return diff > 0 ? diff : 1
}
