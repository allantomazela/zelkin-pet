import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { PageMeta } from '@/components/seo/PageMeta'
import { DogWalkerCard } from '@/components/dogWalker/DogWalkerCard'
import { DogWalkerNearbyMap } from '@/components/dogWalker/DogWalkerNearbyMap'
import { DogWalkerTrendStrip } from '@/components/dogWalker/DogWalkerTrendStrip'
import { WalkRequestPanel } from '@/components/dogWalker/WalkRequestPanel'
import { WalkerMapSelectionCard } from '@/components/dogWalker/WalkerMapSelectionCard'
import { PAGE_META } from '@/lib/pageMeta'
import { pickTrendingWalkers } from '@/lib/dogWalkerReputation'
import { formatDistanceKm } from '@/lib/dogWalkerPresence'
import { useNearbyDogWalkers } from '@/hooks/useNearbyDogWalkers'

export default function DogWalkersPage() {
  const [query, setQuery] = useState('')
  const [onlyPickup, setOnlyPickup] = useState(false)
  const [selectedId, setSelectedId] = useState('')
  const {
    nearbyWalkers,
    tutorLocation,
    onlyNearby,
    locating,
    loading,
    error,
    locationError,
    radiusKm,
    setOnlyNearby,
    locateTutor,
  } = useNearbyDogWalkers()

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return nearbyWalkers.filter((item) => {
      if (onlyPickup && !item.offersPickup) return false
      if (onlyNearby && (item.distanceKm == null || item.distanceKm > radiusKm)) return false
      if (!term) return true
      return [item.displayName, item.city, item.state, item.neighborhood].join(' ').toLowerCase().includes(term)
    })
  }, [nearbyWalkers, onlyNearby, onlyPickup, query, radiusKm])

  const markers = useMemo(
    () =>
      filtered
        .filter((item) => item.isLive && item.latitude != null && item.longitude != null)
        .map((item) => ({
          userId: item.userId,
          name: item.displayName,
          latitude: item.latitude as number,
          longitude: item.longitude as number,
        })),
    [filtered],
  )

  const selectedWalker = filtered.find((item) => item.userId === selectedId) ?? null
  const trendingWalkers = useMemo(() => pickTrendingWalkers(filtered), [filtered])
  const liveNearbyCount = useMemo(
    () =>
      filtered.filter((item) => {
        if (!item.isLive) return false
        if (tutorLocation && item.distanceKm != null) return item.distanceKm <= radiusKm
        return true
      }).length,
    [filtered, radiusKm, tutorLocation],
  )

  const handleSelect = useCallback((userId: string) => {
    setSelectedId(userId)
    document.getElementById(`walker-${userId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:py-16">
      <PageMeta title={PAGE_META.dogWalkers.title} description={PAGE_META.dogWalkers.description} />
      <div className="mb-8 space-y-3">
        <h1 className="text-3xl text-[#35124A]">Dog walkers perto de você</h1>
        <p className="max-w-2xl leading-relaxed text-[#66547A]">
          O mapa mostra você e os dog walkers disponíveis. Peça o passeio pela plataforma; o parceiro
          aceita ou recusa na hora. Depois do aceite, você acompanha a posição aproximada até o fim.
        </p>
        <Link to="/seja-dog-walker" className="inline-flex text-sm font-semibold text-[#5E2B7E]">
          Tenho cadastro aprovado e quero oferecer passeios
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="button"
          onClick={() => void locateTutor()}
          disabled={locating}
          className="bg-[#35124A] font-bold text-white hover:bg-[#4A1C66]"
        >
          {locating ? 'Localizando...' : tutorLocation ? 'Atualizar minha posição' : 'Usar minha localização'}
        </Button>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome, bairro ou cidade"
          className="sm:max-w-md"
        />
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <label className="flex items-center gap-2 text-sm text-[#35124A]">
          <input type="checkbox" checked={onlyPickup} onChange={(event) => setOnlyPickup(event.target.checked)} />
          Só quem busca em casa
        </label>
        <label className="flex items-center gap-2 text-sm text-[#35124A]">
          <input
            type="checkbox"
            checked={onlyNearby}
            disabled={!tutorLocation}
            onChange={(event) => setOnlyNearby(event.target.checked)}
          />
          Só disponíveis até {radiusKm} km
        </label>
      </div>

      {locationError ? <p className="mb-4 text-sm font-semibold text-[#B3261E]">{locationError}</p> : null}
      <DogWalkerTrendStrip walkers={trendingWalkers} onSelect={handleSelect} />
      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
        <div>
          <DogWalkerNearbyMap
            tutorLocation={tutorLocation}
            markers={markers}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
          <p className="mt-2 text-xs text-[#66547A]">
            {locating
              ? 'Localizando sua posição no mapa...'
              : markers.length === 0
                ? 'Não há dog walker disponível na sua região ou localidade agora. Os perfis publicados continuam na lista.'
                : `${markers.length} ${markers.length === 1 ? 'dog walker disponível' : 'dog walkers disponíveis'} no mapa.`}
          </p>
        </div>
        <div className="space-y-4">
          <WalkRequestPanel
            tutorLocation={tutorLocation}
            selectedWalker={selectedWalker}
            liveNearbyCount={liveNearbyCount}
          />
          {selectedWalker ? (
            <WalkerMapSelectionCard walker={selectedWalker} />
          ) : (
            <p className="rounded-[24px] border border-dashed border-[#E3D6EC] bg-white p-4 text-sm text-[#66547A]">
              Toque no ícone de um dog walker no mapa para ver o cartão e pedir o passeio.
            </p>
          )}
        </div>
      </div>

      {loading ? <p className="text-[#66547A]">Carregando dog walkers...</p> : null}
      {error ? <p className="text-sm font-semibold text-[#B3261E]">{error}</p> : null}
      {!loading && !error && filtered.length === 0 ? (
        <p className="rounded-3xl border border-[#E3D6EC] bg-white p-6 text-[#66547A]">
          {nearbyWalkers.length === 0
            ? 'Ainda não há dog walkers publicados. Perfis aprovados aparecem aqui.'
            : 'Nenhum dog walker encontrado com esses filtros.'}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <div key={item.userId} id={`walker-${item.userId}`} className="space-y-2">
            {item.isLive ? (
              <p className="text-xs font-semibold text-[#5E2B7E]">
                Disponível agora
                {item.distanceKm != null ? ` · ${formatDistanceKm(item.distanceKm)}` : ''}
              </p>
            ) : null}
            <DogWalkerCard walker={item} />
          </div>
        ))}
      </div>
    </div>
  )
}
