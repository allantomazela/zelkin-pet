import { matchBrazilLocationLabel } from '@/lib/brazilLocations'

export interface DetectedLocation {
  label: string
  city: string
  uf: string
}

export interface LocationDetectionResult {
  ok: boolean
  location?: DetectedLocation
  message?: string
}

interface ReverseGeocodeResponse {
  countryCode?: string
  locality?: string
  city?: string
  principalSubdivision?: string
  principalSubdivisionCode?: string
}

const GEOLOCATION_TIMEOUT_MS = 10000
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client'

export function isGeolocationSupported(): boolean {
  return typeof navigator !== 'undefined' && Boolean(navigator.geolocation)
}

export async function getGeolocationPermissionState(): Promise<PermissionState | 'unsupported'> {
  if (!isGeolocationSupported()) return 'unsupported'
  if (!navigator.permissions?.query) return 'prompt'

  try {
    const status = await navigator.permissions.query({ name: 'geolocation' })
    return status.state
  } catch {
    return 'prompt'
  }
}

export function getCurrentCoordinates(options?: { highAccuracy?: boolean }): Promise<GeolocationCoordinates> {
  return new Promise((resolve, reject) => {
    if (!isGeolocationSupported()) {
      reject(new Error('Seu navegador não oferece localização.'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position.coords),
      (error) => reject(error),
      {
        enableHighAccuracy: Boolean(options?.highAccuracy),
        timeout: GEOLOCATION_TIMEOUT_MS,
        maximumAge: options?.highAccuracy ? 15 * 1000 : 5 * 60 * 1000,
      },
    )
  })
}

export function watchCurrentCoordinates(
  onUpdate: (coords: GeolocationCoordinates) => void,
  onError: (error: unknown) => void,
) {
  if (!isGeolocationSupported()) {
    onError(new Error('Seu navegador não oferece localização.'))
    return () => undefined
  }

  const watchId = navigator.geolocation.watchPosition(
    (position) => onUpdate(position.coords),
    (error) => onError(error),
    {
      enableHighAccuracy: true,
      timeout: GEOLOCATION_TIMEOUT_MS,
      maximumAge: 10 * 1000,
    },
  )

  return () => navigator.geolocation.clearWatch(watchId)
}

export async function reverseGeocodeBrazil(
  latitude: number,
  longitude: number,
): Promise<LocationDetectionResult> {
  try {
    const url = new URL(REVERSE_GEOCODE_URL)
    url.searchParams.set('latitude', String(latitude))
    url.searchParams.set('longitude', String(longitude))
    url.searchParams.set('localityLanguage', 'pt')

    const response = await fetch(url)
    if (!response.ok) {
      return { ok: false, message: 'Não foi possível identificar sua cidade agora.' }
    }

    const data = (await response.json()) as ReverseGeocodeResponse
    if (data.countryCode && data.countryCode !== 'BR') {
      return {
        ok: false,
        message: 'A localização atual está fora do Brasil. Escolha uma cidade na busca.',
      }
    }

    const uf = (data.principalSubdivisionCode ?? '').replace(/^BR-/i, '')
    const cityName = data.locality?.trim() || data.city?.trim() || ''
    const label = matchBrazilLocationLabel(cityName, uf, data.principalSubdivision ?? '')

    if (!label) {
      return { ok: false, message: 'Não encontramos sua cidade na lista do Brasil.' }
    }

    return {
      ok: true,
      location: { label, city: cityName, uf },
    }
  } catch {
    return { ok: false, message: 'Não foi possível identificar sua cidade agora.' }
  }
}

export async function detectCurrentBrazilLocation(): Promise<LocationDetectionResult> {
  try {
    const coords = await getCurrentCoordinates()
    return reverseGeocodeBrazil(coords.latitude, coords.longitude)
  } catch (error) {
    return { ok: false, message: getLocationErrorMessage(error) }
  }
}

export function getLocationErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'code' in error) {
    const code = Number((error as { code: unknown }).code)
    if (code === 1) return 'Permissão de localização recusada. Você pode escolher a cidade na busca.'
    if (code === 2) return 'Não conseguimos ler sua localização agora.'
    if (code === 3) return 'A localização demorou demais. Tente de novo ou escolha a cidade.'
  }

  if (error instanceof Error && error.message) return error.message
  return 'Não foi possível usar sua localização agora.'
}
