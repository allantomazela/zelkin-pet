import { Link, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { useData } from '@/context/DataContext'
import { getPublicNavLinks, isNavActive } from '@/components/layout/navLinks'

interface MobileDrawerProps {
  open: boolean
  onClose: () => void
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const { currentUser, isAuthenticated } = useData()
  const location = useLocation()

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-300">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <BrandLogo />
          <button onClick={onClose} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 mx-4 mt-4 bg-[#FAF5FC] border border-gray-100 rounded-2xl flex items-center gap-3">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-12 h-12 rounded-full object-cover ring-2 ring-[#FF6F59]"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-bold text-sm text-gray-900 truncate">{currentUser.name}</span>
            <span className="text-xs text-gray-500">
              {currentUser.canHost ? 'Anfitrião Pet' : 'Tutor / Hóspede'}
            </span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {getPublicNavLinks(currentUser).map((link) => {
            const isActive = isNavActive(location.pathname, link.path)
            const Icon = link.icon
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-base font-semibold transition-colors min-h-[44px] ${
                  isActive ? 'bg-[#EBDDFA] text-[#35124A]' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#FF6F59]' : 'text-gray-400'}`} />
                {link.label}
              </Link>
            )
          })}

          <div className="pt-4 border-t border-gray-100 mt-4">
            <Link
              to={currentUser.canHost ? '/host' : isAuthenticated ? '/seja-anfitriao' : '/login'}
              className="block px-4 py-3 rounded-2xl text-base font-semibold text-[#35124A] bg-[#EBDDFA]"
            >
              {currentUser.canHost ? 'Painel do Anfitrião' : isAuthenticated ? 'Seja um Anfitrião' : 'Entrar'}
            </Link>
          </div>
        </nav>
      </div>
    </div>
  )
}
