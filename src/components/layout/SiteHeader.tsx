import { Link, useLocation } from 'react-router-dom'
import { Menu, Sparkles } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { useData } from '@/context/DataContext'
import { isNavActive, NAV_LINKS } from '@/components/layout/navLinks'
import { UserMenu } from '@/components/layout/UserMenu'

interface SiteHeaderProps {
  isScrolled: boolean
  onOpenMobileMenu: () => void
}

export function SiteHeader({ isScrolled, onOpenMobileMenu }: SiteHeaderProps) {
  const { currentUser } = useData()
  const location = useLocation()

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-white transition-shadow duration-200 ${
        isScrolled ? 'shadow-md border-b border-gray-100' : 'border-b border-gray-100'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-4 h-20 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F59] rounded-xl p-1"
        >
          <BrandLogo className="group-hover:scale-105 transition-transform duration-200" />
        </Link>

        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {NAV_LINKS.map((link) => {
            const isActive = isNavActive(location.pathname, link.path)
            const Icon = link.icon
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#EBDDFA] text-[#35124A] shadow-sm'
                    : 'text-[#66547A] hover:text-[#35124A] hover:bg-gray-100/70'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#FF6F59]' : 'text-gray-400'}`} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/host"
            className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-[#35124A] bg-[#EBDDFA] hover:bg-[#EBDDFA] px-3 py-2 rounded-full transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF6F59]" />
            {currentUser.canHost ? 'Modo Anfitrião' : 'Seja um Anfitrião'}
          </Link>

          <UserMenu />

          <button
            onClick={onOpenMobileMenu}
            aria-label="Abrir menu"
            className="md:hidden p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 focus:outline-none"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  )
}
