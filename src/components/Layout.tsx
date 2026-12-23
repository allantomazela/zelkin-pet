import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BrandBar } from '@/components/layout/BrandBar'
import { MobileDrawer } from '@/components/layout/MobileDrawer'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'

export default function Layout() {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#FAF5FC] text-[#35124A]">
      <div className="sticky top-0 z-40">
        <BrandBar />
        <SiteHeader isScrolled={isScrolled} onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      </div>
      <MobileDrawer open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <main className="w-full min-w-0 flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
