import L from 'leaflet'

const TUTOR_ICON = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="8" r="3.2" fill="#fff"/>
    <path d="M5.5 19c.8-3.4 3.3-5.2 6.5-5.2S17.7 15.6 18.5 19" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
  </svg>
`

const WALKER_ICON = `
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="8" cy="8" r="1.7" fill="#fff"/>
    <circle cx="12" cy="6.4" r="1.7" fill="#fff"/>
    <circle cx="16" cy="8" r="1.7" fill="#fff"/>
    <circle cx="7.2" cy="12.2" r="1.6" fill="#fff"/>
    <path d="M9.2 16.8c.6-2.4 1.8-3.6 2.8-3.6s2.2 1.2 2.8 3.6c.3 1.2-.6 2.2-1.7 2.2h-2.2c-1.1 0-2-1-1.7-2.2z" fill="#fff"/>
  </svg>
`

function pinHtml(kind: 'tutor' | 'walker', selected: boolean, label: string) {
  const selectedClass = selected ? ' is-selected' : ''
  const icon = kind === 'tutor' ? TUTOR_ICON : WALKER_ICON
  return `<div class="zelkin-map-pin zelkin-map-pin-${kind}${selectedClass}" title="${label}">${icon}</div>`
}

export function createTutorMapIcon() {
  return L.divIcon({
    className: 'zelkin-map-icon',
    html: pinHtml('tutor', false, 'Você'),
    iconSize: [42, 42],
    iconAnchor: [21, 21],
  })
}

export function createWalkerMapIcon(name: string, selected: boolean) {
  return L.divIcon({
    className: 'zelkin-map-icon',
    html: pinHtml('walker', selected, name.replace(/"/g, '')),
    iconSize: selected ? [50, 50] : [44, 44],
    iconAnchor: selected ? [25, 25] : [22, 22],
  })
}
