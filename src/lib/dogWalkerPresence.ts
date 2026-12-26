export const WALKER_NEARBY_RADIUS_KM = 20
export const WALKER_PRESENCE_STALE_MS = 10 * 60 * 1000
export const WALKER_PRESENCE_HEARTBEAT_MS = 15 * 1000
export const WALKER_PRESENCE_REFRESH_MS = 20 * 1000

export interface GeoPoint {
  latitude: number
  longitude: number
}

export function roundApproximateCoordinate(value: number) {
  return Math.round(value * 1000) / 1000
}

export function distanceKm(from: GeoPoint, to: GeoPoint) {
  const earthRadiusKm = 6371
  const latDelta = toRadians(to.latitude - from.latitude)
  const lngDelta = toRadians(to.longitude - from.longitude)
  const lat1 = toRadians(from.latitude)
  const lat2 = toRadians(to.latitude)
  const haversine =
    Math.sin(latDelta / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(lngDelta / 2) ** 2
  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(haversine)))
}

export function formatDistanceKm(value: number) {
  if (value < 1) return `${Math.round(value * 1000)} m`
  return `${value.toFixed(1).replace('.', ',')} km`
}

export function isPresenceFresh(updatedAt: string, now = Date.now()) {
  return now - new Date(updatedAt).getTime() <= WALKER_PRESENCE_STALE_MS
}

function toRadians(value: number) {
  return (value * Math.PI) / 180
}
