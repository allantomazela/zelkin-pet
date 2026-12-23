import { Link, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { PageMeta } from '@/components/seo/PageMeta'
import { PAGE_META } from '@/lib/pageMeta'

export default function NotFound() {
  const location = useLocation()

  useEffect(() => {
    console.error('Rota não encontrada:', location.pathname)
  }, [location.pathname])

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#FAF5FC] px-4 py-10">
      <PageMeta title={PAGE_META.notFound.title} description={PAGE_META.notFound.description} />
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <h1 className="text-4xl font-semibold text-[#35124A]">Página não encontrada</h1>
        <p className="text-[#66547A]">O endereço {location.pathname} não existe no Zelkin Pet.</p>
        <Button asChild className="bg-[#FF6F59] text-[#35124A] hover:bg-[#F75A42]">
          <Link to="/">Voltar para o início</Link>
        </Button>
      </div>
    </div>
  )
}
