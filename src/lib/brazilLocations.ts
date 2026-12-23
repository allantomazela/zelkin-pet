import brazilCitiesJson from '@/data/brazilCities.json'
import { normalizeSearchText } from '@/lib/searchText'

export interface BrazilState {
  uf: string
  name: string
}

export interface BrazilCity {
  name: string
  uf: string
}

export interface LocationSuggestion {
  type: 'city' | 'state' | 'all'
  label: string
  value: string
  hint: string
}

interface BrazilCityRow {
  n: string
  uf: string
}

export const BRAZIL_STATES: BrazilState[] = [
  { uf: 'AC', name: 'Acre' },
  { uf: 'AL', name: 'Alagoas' },
  { uf: 'AP', name: 'Amapá' },
  { uf: 'AM', name: 'Amazonas' },
  { uf: 'BA', name: 'Bahia' },
  { uf: 'CE', name: 'Ceará' },
  { uf: 'DF', name: 'Distrito Federal' },
  { uf: 'ES', name: 'Espírito Santo' },
  { uf: 'GO', name: 'Goiás' },
  { uf: 'MA', name: 'Maranhão' },
  { uf: 'MT', name: 'Mato Grosso' },
  { uf: 'MS', name: 'Mato Grosso do Sul' },
  { uf: 'MG', name: 'Minas Gerais' },
  { uf: 'PA', name: 'Pará' },
  { uf: 'PB', name: 'Paraíba' },
  { uf: 'PR', name: 'Paraná' },
  { uf: 'PE', name: 'Pernambuco' },
  { uf: 'PI', name: 'Piauí' },
  { uf: 'RJ', name: 'Rio de Janeiro' },
  { uf: 'RN', name: 'Rio Grande do Norte' },
  { uf: 'RS', name: 'Rio Grande do Sul' },
  { uf: 'RO', name: 'Rondônia' },
  { uf: 'RR', name: 'Roraima' },
  { uf: 'SC', name: 'Santa Catarina' },
  { uf: 'SP', name: 'São Paulo' },
  { uf: 'SE', name: 'Sergipe' },
  { uf: 'TO', name: 'Tocantins' },
]

export const POPULAR_CITY_LABELS = [
  'São Paulo, SP',
  'Rio de Janeiro, RJ',
  'Belo Horizonte, MG',
  'Curitiba, PR',
  'Porto Alegre, RS',
  'Salvador, BA',
  'Fortaleza, CE',
  'Brasília, DF',
  'Recife, PE',
  'Campinas, SP',
  'Florianópolis, SC',
  'Goiânia, GO',
]

const BRAZIL_CITIES: BrazilCity[] = (brazilCitiesJson as BrazilCityRow[]).map((row) => ({
  name: row.n,
  uf: row.uf,
}))

const STATE_BY_UF = new Map(BRAZIL_STATES.map((state) => [state.uf, state]))

export function getStateByUf(uf: string): BrazilState | undefined {
  return STATE_BY_UF.get(uf.trim().toUpperCase())
}

export function formatCityLabel(city: BrazilCity): string {
  return `${city.name}, ${city.uf}`
}

export function getCitiesByUf(uf: string): BrazilCity[] {
  const normalizedUf = uf.trim().toUpperCase()
  return BRAZIL_CITIES.filter((city) => city.uf === normalizedUf)
}

export function isKnownCity(name: string, uf: string): boolean {
  const normalizedName = normalizeSearchText(name)
  const normalizedUf = uf.trim().toUpperCase()
  return BRAZIL_CITIES.some(
    (city) => city.uf === normalizedUf && normalizeSearchText(city.name) === normalizedName,
  )
}

export function findCityByNameAndUf(name: string, uf: string): BrazilCity | undefined {
  const normalizedName = normalizeSearchText(name)
  const normalizedUf = uf.trim().toUpperCase()
  return BRAZIL_CITIES.find(
    (city) => city.uf === normalizedUf && normalizeSearchText(city.name) === normalizedName,
  )
}

export function matchBrazilLocationLabel(cityName: string, uf: string, stateName = ''): string | undefined {
  const city = findCityByNameAndUf(cityName, uf)
  if (city) return formatCityLabel(city)

  const state = getStateByUf(uf) ?? findStateByLocationQuery(stateName)
  return state?.name
}

export function findStateByLocationQuery(location: string): BrazilState | undefined {
  const query = normalizeSearchText(location)
  if (!query) return undefined

  return BRAZIL_STATES.find(
    (state) =>
      normalizeSearchText(state.uf) === query || normalizeSearchText(state.name) === query,
  )
}

export function searchLocations(query: string, limit = 40): LocationSuggestion[] {
  const normalizedQuery = normalizeSearchText(query)

  if (!normalizedQuery) {
    return [
      ...POPULAR_CITY_LABELS.map((label) => ({
        type: 'city' as const,
        label,
        value: label,
        hint: 'Destino popular',
      })),
      ...BRAZIL_STATES.map((state) => ({
        type: 'state' as const,
        label: state.name,
        value: state.name,
        hint: `Estado · ${state.uf}`,
      })),
    ]
  }

  const stateMatches = BRAZIL_STATES.filter((state) => {
    const name = normalizeSearchText(state.name)
    const uf = normalizeSearchText(state.uf)
    return name.includes(normalizedQuery) || uf === normalizedQuery
  }).map((state) => ({
    type: 'state' as const,
    label: state.name,
    value: state.name,
    hint: `Estado · ${state.uf}`,
  }))

  const cityMatches = BRAZIL_CITIES.map((city) => {
    const cityName = normalizeSearchText(city.name)
    const label = normalizeSearchText(formatCityLabel(city))
    const startsWithQuery = cityName.startsWith(normalizedQuery)
    const includesQuery = cityName.includes(normalizedQuery) || label.includes(normalizedQuery)
    if (!includesQuery) return null

    return {
      suggestion: {
        type: 'city' as const,
        label: formatCityLabel(city),
        value: formatCityLabel(city),
        hint: getStateByUf(city.uf)?.name ?? city.uf,
      },
      rank: cityName === normalizedQuery ? 0 : startsWithQuery ? 1 : 2,
    }
  })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .sort(
      (left, right) =>
        left.rank - right.rank ||
        left.suggestion.label.localeCompare(right.suggestion.label, 'pt-BR'),
    )
    .map((item) => item.suggestion)

  return [...stateMatches, ...cityMatches].slice(0, limit)
}

export function filterCitiesByUf(uf: string, query: string, limit = 50): BrazilCity[] {
  const cities = getCitiesByUf(uf)
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) return cities.slice(0, limit)

  return cities
    .filter((city) => normalizeSearchText(city.name).includes(normalizedQuery))
    .slice(0, limit)
}
