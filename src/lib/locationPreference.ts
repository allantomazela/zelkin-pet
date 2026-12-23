const STORAGE_KEY = 'zelkin-pet-location-preference'

export type LocationPreferenceStatus = 'accepted' | 'dismissed'

export interface LocationPreference {
  status: LocationPreferenceStatus
  label?: string
}

export function readLocationPreference(): LocationPreference | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null

    const parsed = JSON.parse(raw) as LocationPreference
    if (parsed.status !== 'accepted' && parsed.status !== 'dismissed') return null

    return {
      status: parsed.status,
      label: typeof parsed.label === 'string' ? parsed.label : undefined,
    }
  } catch {
    return null
  }
}

export function saveLocationPreference(preference: LocationPreference): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preference))
}
