import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { GeoPoint } from '@/lib/dogWalkerPresence'
import { createTutorMapIcon, createWalkerMapIcon } from '@/lib/walkerMapIcons'

export interface WalkerMapMarker {
  userId: string
  name: string
  latitude: number
  longitude: number
}

interface DogWalkerNearbyMapProps {
  tutorLocation: GeoPoint | null
  markers: WalkerMapMarker[]
  selectedId?: string
  onSelect?: (userId: string) => void
  compact?: boolean
  mapLabel?: string
}

const BRAZIL_CENTER: L.LatLngExpression = [-14.235, -51.9253]

export function DogWalkerNearbyMap({
  tutorLocation,
  markers,
  selectedId,
  onSelect,
  compact = false,
  mapLabel = 'Mapa de dog walkers próximos',
}: DogWalkerNearbyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
      zoomControl: false,
    }).setView(BRAZIL_CENTER, 4)
    L.control.zoom({ position: 'bottomright' }).addTo(map)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map)
    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 0)
    return () => {
      window.clearTimeout(resizeTimer)
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    if (!map || !layer) return

    layer.clearLayers()
    const bounds: L.LatLngExpression[] = []

    if (tutorLocation) {
      const tutorMarker = L.marker([tutorLocation.latitude, tutorLocation.longitude], {
        icon: createTutorMapIcon(),
        keyboard: false,
      }).bindTooltip('Você', { direction: 'top', offset: [0, -18] })
      layer.addLayer(tutorMarker)
      bounds.push([tutorLocation.latitude, tutorLocation.longitude])
    }

    markers.forEach((marker) => {
      const selected = marker.userId === selectedId
      const pin = L.marker([marker.latitude, marker.longitude], {
        icon: createWalkerMapIcon(marker.name, selected),
        keyboard: true,
        title: marker.name,
      })
      pin.bindTooltip(marker.name, { direction: 'top', offset: [0, -18] })
      pin.on('click', () => onSelect?.(marker.userId))
      layer.addLayer(pin)
      bounds.push([marker.latitude, marker.longitude])
    })

    if (bounds.length === 1) {
      map.setView(bounds[0], 14)
      return
    }
    if (bounds.length > 1) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 15 })
    }
  }, [markers, onSelect, selectedId, tutorLocation])

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#E3D6EC] shadow-[0_18px_40px_rgba(53,18,74,0.08)]">
      <div
        ref={containerRef}
        className={compact ? 'h-[240px] w-full sm:h-[300px]' : 'h-[380px] w-full sm:h-[520px]'}
        aria-label={mapLabel}
      />
      <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#35124A] shadow-sm">
        <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#35124A]" />
        Você
        <span className="mx-2 text-[#CDB8DC]">·</span>
        <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#FF6F59]" />
        Dog walker
      </div>
    </div>
  )
}
