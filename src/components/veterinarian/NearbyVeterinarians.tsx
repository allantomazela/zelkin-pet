import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listPublicVeterinarians } from '@/services/veterinarians'
import type { VeterinarianListing } from '@/types'

interface NearbyVeterinariansProps {
  city?: string
  state?: string
}

export function NearbyVeterinarians({ city, state }: NearbyVeterinariansProps) {
  const [items, setItems] = useState<VeterinarianListing[]>([])

  useEffect(() => {
    let cancelled = false
    listPublicVeterinarians()
      .then((rows) => {
        if (cancelled) return
        const local = rows.filter((item) => {
          if (state && item.state !== state) return false
          if (city && item.city.toLowerCase() !== city.toLowerCase()) return false
          return true
        })
        setItems((local.length > 0 ? local : rows).slice(0, 3))
      })
      .catch(() => {
        if (!cancelled) setItems([])
      })
    return () => {
      cancelled = true
    }
  }, [city, state])

  return (
    <section className="mt-10 rounded-3xl border border-[#E3D6EC] bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#35124A]">Veterinários para acionar</h2>
        <Link to="/veterinarios" className="text-sm font-semibold text-[#5E2B7E]">
          Ver todos
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-[#66547A]">
          Ainda não há veterinários publicados. O cadastro é gratuito e passa por verificação.
        </p>
      ) : (
        <ul className="space-y-2 text-sm text-[#66547A]">
          {items.map((item) => (
            <li key={item.userId}>
              <Link to={`/veterinarios/${item.userId}`} className="font-semibold text-[#35124A] hover:underline">
                {item.displayName}
              </Link>
              {' · '}
              {item.clinicName} · {item.city}/{item.state}
              {item.offers24h ? ' · 24h' : ''}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
