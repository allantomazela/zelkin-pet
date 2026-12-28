import { useCallback, useEffect, useMemo, useState } from 'react'
import { detectCurrentBrazilLocation, getLocationErrorMessage } from '@/lib/currentLocation'
import { readLocationPreference } from '@/lib/locationPreference'
import { normalizeSearchText } from '@/lib/searchText'
import { listPublicVeterinarians } from '@/services/veterinarians'
import type { VeterinarianListing } from '@/types'

export interface TutorCity {
  city: string
  state: string
  label: string
}

export function useNearbyVeterinarians() {
  const [veterinarians, setVeterinarians] = useState<VeterinarianListing[]>([])
  const [tutorCity, setTutorCity] = useState<TutorCity | null>(null)
  const [onlySameCity, setOnlySameCity] = useState(false)
  const [locating, setLocating] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [locationError, setLocationError] = useState('')

  useEffect(() => {
    let cancelled = false
    listPublicVeterinarians()
      .then((rows) => {
        if (!cancelled) setVeterinarians(rows)
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Não foi possível carregar o diretório.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const locateTutor = useCallback(async () => {
    setLocating(true)
    setLocationError('')
    try {
      const result = await detectCurrentBrazilLocation()
      if (result.ok && result.location) {
        setTutorCity({
          city: result.location.city,
          state: result.location.uf,
          label: result.location.label,
        })
        setOnlySameCity(true)
        return
      }

      const savedCity = parseCityLabel(readLocationPreference()?.label)
      if (savedCity) {
        setTutorCity(savedCity)
        setOnlySameCity(true)
        return
      }

      setLocationError(result.message ?? 'Não foi possível identificar sua cidade agora.')
    } catch (locateError) {
      setLocationError(getLocationErrorMessage(locateError))
    } finally {
      setLocating(false)
    }
  }, [])

  useEffect(() => {
    void locateTutor()
  }, [locateTutor])

  const nearbyVeterinarians = useMemo(() => {
    return [...veterinarians].sort((left, right) => {
      const leftMatch = tutorCity ? isSameCity(left, tutorCity) : false
      const rightMatch = tutorCity ? isSameCity(right, tutorCity) : false
      if (leftMatch !== rightMatch) return leftMatch ? -1 : 1
      return left.displayName.localeCompare(right.displayName, 'pt-BR')
    })
  }, [tutorCity, veterinarians])

  return {
    nearbyVeterinarians,
    tutorCity,
    onlySameCity,
    locating,
    loading,
    error,
    locationError,
    setOnlySameCity,
    locateTutor,
  }
}

export function isSameCity(veterinarian: VeterinarianListing, tutorCity: TutorCity) {
  return (
    normalizeSearchText(veterinarian.city) === normalizeSearchText(tutorCity.city) &&
    veterinarian.state.trim().toUpperCase() === tutorCity.state.trim().toUpperCase()
  )
}

function parseCityLabel(label?: string): TutorCity | null {
  if (!label) return null
  const [city, state] = label.split(',').map((part) => part.trim())
  if (!city || !state) return null
  return { city, state: state.toUpperCase(), label }
}
