import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '@/components/ui/input'
import { PageMeta } from '@/components/seo/PageMeta'
import { DogWalkerCard } from '@/components/dogWalker/DogWalkerCard'
import { PAGE_META } from '@/lib/pageMeta'
import { listPublicDogWalkers } from '@/services/dogWalkers'
import type { DogWalkerListing } from '@/types'

export default function DogWalkersPage() {
  const [items, setItems] = useState<DogWalkerListing[]>([])
  const [query, setQuery] = useState('')
  const [onlyPickup, setOnlyPickup] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    listPublicDogWalkers()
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
      if (onlyPickup && !item.offersPickup) return false
      if (!term) return true
      return [item.displayName, item.city, item.state, item.neighborhood].join(' ').toLowerCase().includes(term)
    })
  }, [items, onlyPickup, query])

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:py-16">
      <PageMeta title={PAGE_META.dogWalkers.title} description={PAGE_META.dogWalkers.description} />
      <div className="mb-8 space-y-3">
        <h1 className="text-3xl text-[#35124A]">Dog walkers parceiros</h1>
        <p className="max-w-2xl leading-relaxed text-[#66547A]">
          Pessoas com identidade validada e cadastro aprovado para passear cães. O contato é direto,
          por telefone ou WhatsApp.
        </p>
        <Link to="/seja-dog-walker" className="inline-flex text-sm font-semibold text-[#5E2B7E]">
          Tenho cadastro aprovado e quero oferecer passeios
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome, bairro ou cidade"
          className="sm:max-w-md"
        />
        <label className="flex items-center gap-2 text-sm text-[#35124A]">
          <input
            type="checkbox"
            checked={onlyPickup}
            onChange={(event) => setOnlyPickup(event.target.checked)}
          />
          Só quem busca em casa
        </label>
      </div>

      {loading ? <p className="text-[#66547A]">Carregando dog walkers...</p> : null}
      {error ? <p className="text-sm font-semibold text-[#B3261E]">{error}</p> : null}
      {!loading && !error && filtered.length === 0 ? (
        <p className="rounded-3xl border border-[#E3D6EC] bg-white p-6 text-[#66547A]">
          {items.length === 0
            ? 'Ainda não há dog walkers publicados. Perfis aprovados aparecem aqui.'
            : 'Nenhum dog walker encontrado com esses filtros.'}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => (
          <DogWalkerCard key={item.userId} walker={item} />
        ))}
      </div>
    </div>
  )
}
