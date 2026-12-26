import { Link, useLocation } from 'react-router-dom'
import { Menu, Sparkles } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { useData } from '@/context/DataContext'
import { canOperateAsHost } from '@/lib/registrationAccess'
import { getPublicNavLinks, isNavActive } from '@/components/layout/navLinks'
import { UserMenu } from '@/components/layout/UserMenu'

interface SiteHeaderProps {
  isScrolled: boolean
  onOpenMobileMenu: () => void
}

const HEADER_ACTION_CLASS =
  'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-sm font-bold leading-none min-[1680px]:px-3.5'

export function SiteHeader({ isScrolled, onOpenMobileMenu }: SiteHeaderProps) {
  const { currentUser } = useData()
  const location = useLocation()
  const hostActionLabel = canOperateAsHost(currentUser) ? 'Modo Anfitrião' : 'Seja um Anfitrião'

  return (
    <header
      className={`w-full bg-white transition-shadow duration-200 ${
        isScrolled ? 'border-b border-gray-100 shadow-md' : 'border-b border-gray-100'
      }`}
    >
      <div className="mx-auto flex h-20 w-full items-center gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
        <Link
          to="/"
          aria-label="Ir para o início"
          className="flex shrink-0 items-center rounded-xl p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F59]"
        >
          <BrandLogo />
        </Link>

        <nav className="ml-auto hidden min-w-0 items-center justify-end gap-1 xl:flex min-[1680px]:gap-2">
          {getPublicNavLinks(currentUser).map((link) => {
            const isActive = isNavActive(location.pathname, link.path)
            const Icon = link.icon
            return (
              <Link
                key={link.path}
                to={link.path}
                title={link.label}
                aria-label={link.label}
                className={`${HEADER_ACTION_CLASS} whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EBDDFA] text-[#35124A] shadow-sm'
                    : 'text-[#66547A] hover:bg-gray-100/70 hover:text-[#35124A]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#FF6F59]' : 'text-gray-400'}`} />
                <span className="hidden min-[1680px]:inline">{link.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 xl:ml-0">
          <Link
            to={canOperateAsHost(currentUser) ? '/host' : '/seja-anfitriao'}
            title={hostActionLabel}
            aria-label={hostActionLabel}
            className={`${HEADER_ACTION_CLASS} hidden bg-[#EBDDFA] text-[#35124A] hover:bg-[#E3D0F5] xl:inline-flex`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FF6F59]" />
            <span className="hidden min-[1680px]:inline">{hostActionLabel}</span>
          </Link>

          <UserMenu />

          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Abrir menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F59] xl:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  )
}
