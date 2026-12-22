import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export default function SupabaseConnectionPage() {
  const [message, setMessage] = useState('Conferindo a conexão com o Supabase...')
  const [listingCount, setListingCount] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false

    async function checkConnection() {
      if (!isSupabaseConfigured || !supabase) {
        if (!cancelled) setMessage('As chaves do Supabase ainda não estão no arquivo de ambiente.')
        return
      }

      const { error: sessionError } = await supabase.auth.getSession()
      if (sessionError) {
        if (!cancelled) setMessage('O app chegou no Supabase, mas a autenticação respondeu com erro.')
        return
      }

      const { data, error } = await supabase.from('listings').select('id')
      if (cancelled) return
      if (error) {
        setMessage(`Conexão autenticada, mas a leitura falhou: ${error.message}`)
        return
      }

      setListingCount(data?.length ?? 0)
      setMessage('Conexão ok. O app leu a tabela de anúncios no Supabase.')
    }

    checkConnection().catch(() => {
      if (!cancelled) setMessage('Não foi possível falar com o Supabase agora.')
    })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <h1 className="text-3xl text-[#35124A] mb-3">Conexão com o Supabase</h1>
      <p className="text-[#66547A] leading-relaxed">{message}</p>
      {listingCount !== null ? (
        <p className="mt-4 text-sm text-[#35124A]">Anúncios encontrados: {listingCount}</p>
      ) : null}
    </div>
  )
}
