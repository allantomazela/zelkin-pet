import { useEffect, useRef, useState } from 'react'
import { useData } from '@/context/DataContext'
import { useToast } from '@/hooks/use-toast'
import {
  detectCurrentBrazilLocation,
  getGeolocationPermissionState,
} from '@/lib/currentLocation'
import { readLocationPreference, saveLocationPreference } from '@/lib/locationPreference'

export function useExploreLocation() {
  const { searchFilters, setSearchFilters } = useData()
  const { toast } = useToast()
  const startedRef = useRef(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isDetecting, setIsDetecting] = useState(false)

  const applyLocationLabel = (label: string) => {
    setSearchFilters((prev) => ({ ...prev, location: label }))
  }

  const detectAndApply = async (options?: { silent?: boolean }) => {
    setIsDetecting(true)
    const result = await detectCurrentBrazilLocation()
    setIsDetecting(false)

    if (!result.ok || !result.location) {
      if (!options?.silent) {
        toast({
          title: result.message ?? 'Não foi possível usar sua localização agora.',
          variant: 'destructive',
        })
      }
      return false
    }

    applyLocationLabel(result.location.label)
    saveLocationPreference({ status: 'accepted', label: result.location.label })
    setShowPrompt(false)
    return true
  }

  const acceptPrompt = () => {
    void detectAndApply()
  }

  const dismissPrompt = () => {
    saveLocationPreference({ status: 'dismissed' })
    setShowPrompt(false)
  }

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true

    const preference = readLocationPreference()
    if (preference?.label && !searchFilters.location) {
      applyLocationLabel(preference.label)
    }

    void (async () => {
      const permission = await getGeolocationPermissionState()

      if (permission === 'granted') {
        await detectAndApply({ silent: true })
        return
      }

      if (permission === 'denied' || permission === 'unsupported') return
      if (preference?.status === 'dismissed' || preference?.status === 'accepted') return

      setShowPrompt(true)
    })()
    // Run once on Explore mount to restore or invite the current locality.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    showPrompt,
    isDetecting,
    detectAndApply,
    acceptPrompt,
    dismissPrompt,
  }
}
