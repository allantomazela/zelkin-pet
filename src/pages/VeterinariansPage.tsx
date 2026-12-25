import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '@/components/ui/input'
import { PageMeta } from '@/components/seo/PageMeta'
import { VeterinarianCard } from '@/components/veterinarian/VeterinarianCard'
import { PAGE_META } from '@/lib/pageMeta'
import { listPublicVeterinarians } from '@/services/veterinarians'
import type { VeterinarianListing } from '@/types'

export default function VeterinariansPage() {
  const [items, setItems] = useState<VeterinarianListing[]>([])
  const [query, setQuery] = useState('')
  const [onlyEmergency, setOnlyEmergency] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    listPublicVeterinarians()
      .then((rows) => {
        if (!cancelled) setItems(rows)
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

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return items.filter((item) => {
      if (onlyEmergency && !item.offersEmergency && !item.offers24h) return false
      if (!term) return true
      return [item.displayName, item.clinicName, item.city, item.state, item.neighborhood]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }, [items, onlyEmergency, query])

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:py-16">
      <PageMeta
        title={PAGE_META.veterinarians.title}
        description={PAGE_META.veterinarians.description}
      />
      <div className="mb-8 space-y-3">
        <h1 className="text-3xl text-[#35124A]">Veterinários parceiros</h1>
        <p className="max-w-2xl leading-relaxed text-[#66547A]">
          Profissionais verificados que podem ser acionados quando o pet precisar. O cadastro deles
          é gratuito e reforça a segurança da estadia.
        </p>
        <Link to="/seja-veterinario" className="inline-flex text-sm font-semibold text-[#5E2B7E]">
          Sou veterinário e quero me cadastrar grátis
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome, clínica ou cidade"
          className="sm:max-w-md"
        />
        <label className="flex items-center gap-2 text-sm text-[#35124A]">
          <input
            type="checkbox"
            checked={onlyEmergency}
            onChange={(event) => setOnlyEmergency(event.target.checked)}
          />
          Só emergência ou 24h
        </label>
      </div>

      {loading ? <p className="text-[#66547A]">Carregando veterinários...</p> : null}
      {error ? <p className="text-sm font-semibold text-[#B3261E]">{error}</p> : null}
      {!loading && !error && filtered.length === 0 ? (
        <p className="rounded-3xl border border-[#E3D6EC] bg-white p-6 text-[#66547A]">
          {items.length === 0
            ? 'Ainda não há veterinários publicados. Profissionais aprovados aparecem aqui.'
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
