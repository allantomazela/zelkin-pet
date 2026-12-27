import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { PageMeta } from '@/components/seo/PageMeta'
import { VeterinarianCard } from '@/components/veterinarian/VeterinarianCard'
import { PAGE_META } from '@/lib/pageMeta'
import { isSameCity, useNearbyVeterinarians } from '@/hooks/useNearbyVeterinarians'

export default function VeterinariansPage() {
  const [query, setQuery] = useState('')
  const [onlyEmergency, setOnlyEmergency] = useState(false)
  const {
    nearbyVeterinarians,
    tutorCity,
    onlySameCity,
    locating,
    loading,
    error,
    locationError,
    setOnlySameCity,
    locateTutor,
  } = useNearbyVeterinarians()

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return nearbyVeterinarians.filter((item) => {
      if (onlyEmergency && !item.offersEmergency && !item.offers24h) return false
      if (onlySameCity && tutorCity && !isSameCity(item, tutorCity)) return false
      if (!term) return true
      return [item.displayName, item.clinicName, item.city, item.state, item.neighborhood]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }, [nearbyVeterinarians, onlyEmergency, onlySameCity, query, tutorCity])

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:py-16">
      <PageMeta
        title={PAGE_META.veterinarians.title}
        description={PAGE_META.veterinarians.description}
      />
      <div className="mb-8 space-y-3">
        <h1 className="text-3xl text-[#35124A]">Veterinários parceiros</h1>
        <p className="max-w-2xl leading-relaxed text-[#66547A]">
          A lista usa sua localização para mostrar profissionais da sua cidade. O cadastro deles é
          gratuito e reforça a segurança da estadia.
        </p>
        <Link to="/seja-veterinario" className="inline-flex text-sm font-semibold text-[#5E2B7E]">
          Sou veterinário e quero me cadastrar grátis
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="button"
          onClick={() => void locateTutor()}
          disabled={locating}
          className="bg-[#35124A] font-bold text-white hover:bg-[#4A1C66]"
        >
          {locating ? 'Localizando...' : tutorCity ? 'Atualizar minha localização' : 'Usar minha localização'}
        </Button>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome, clínica ou cidade"
          className="sm:max-w-md"
        />
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <label className="flex items-center gap-2 text-sm text-[#35124A]">
          <input
            type="checkbox"
            checked={onlyEmergency}
            onChange={(event) => setOnlyEmergency(event.target.checked)}
          />
          Só emergência ou 24h
        </label>
        <label className="flex items-center gap-2 text-sm text-[#35124A]">
          <input
            type="checkbox"
            checked={onlySameCity}
            disabled={!tutorCity}
            onChange={(event) => setOnlySameCity(event.target.checked)}
          />
          Só na minha cidade
        </label>
      </div>

      {locating ? <p className="mb-4 text-sm text-[#66547A]">Localizando sua cidade...</p> : null}
      {tutorCity && !locating ? (
        <p className="mb-4 text-sm text-[#66547A]">Mostrando a partir de {tutorCity.label}.</p>
      ) : null}
      {locationError ? <p className="mb-4 text-sm font-semibold text-[#B3261E]">{locationError}</p> : null}

      {loading ? <p className="text-[#66547A]">Carregando veterinários...</p> : null}
      {error ? <p className="text-sm font-semibold text-[#B3261E]">{error}</p> : null}
      {!loading && !error && filtered.length === 0 ? (
        <p className="rounded-3xl border border-[#E3D6EC] bg-white p-6 text-[#66547A]">
          {nearbyVeterinarians.length === 0
            ? 'Ainda não há veterinários publicados. Profissionais aprovados aparecem aqui.'
            : onlySameCity && tutorCity
              ? `Nenhum veterinário publicado em ${tutorCity.label}. Desmarque o filtro de cidade para ver outras regiões.`
              : 'Nenhum veterinário encontrado com esses filtros.'}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <VeterinarianCard key={item.userId} veterinarian={item} />
        ))}
      </div>
    </div>
  )
}
