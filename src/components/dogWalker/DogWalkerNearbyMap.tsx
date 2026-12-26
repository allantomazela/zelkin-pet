import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { GeoPoint } from '@/lib/dogWalkerPresence'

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
  onSelect: (userId: string) => void
}

const BRAZIL_CENTER: L.LatLngExpression = [-14.235, -51.9253]

export function DogWalkerNearbyMap({
  tutorLocation,
  markers,
  selectedId,
  onSelect,
}: DogWalkerNearbyMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(BRAZIL_CENTER, 4)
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
      const tutorMarker = L.circleMarker([tutorLocation.latitude, tutorLocation.longitude], {
        radius: 8,
        color: '#35124A',
        fillColor: '#35124A',
        fillOpacity: 0.9,
      }).bindTooltip('Você')
      layer.addLayer(tutorMarker)
      bounds.push([tutorLocation.latitude, tutorLocation.longitude])
    }

    markers.forEach((marker) => {
      const selected = marker.userId === selectedId
      const pin = L.circleMarker([marker.latitude, marker.longitude], {
        radius: selected ? 11 : 8,
        color: selected ? '#35124A' : '#FF6F59',
        fillColor: '#FF6F59',
        fillOpacity: 0.95,
      })
      pin.bindTooltip(marker.name)
      pin.on('click', () => onSelect(marker.userId))
      layer.addLayer(pin)
      bounds.push([marker.latitude, marker.longitude])
    })

    if (bounds.length === 1) {
      map.setView(bounds[0], 13)
      return
    }
    if (bounds.length > 1) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [28, 28], maxZoom: 14 })
    }
  }, [markers, onSelect, selectedId, tutorLocation])

  return (
    <div
      ref={containerRef}
      className="h-[320px] w-full overflow-hidden rounded-3xl border border-[#E3D6EC] sm:h-[420px]"
      aria-label="Mapa de dog walkers próximos"
    />
  )
}
