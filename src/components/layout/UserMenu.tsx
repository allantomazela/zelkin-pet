import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown, Dog, Footprints, LayoutDashboard, LogOut, Shield, Star, Stethoscope, UserRound } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useData } from '@/context/DataContext'
import { profilePersonaLabel } from '@/lib/profileLocks'
import { canOperateAsHost, canOperateAsVet, canOperateAsWalker } from '@/lib/registrationAccess'

export function UserMenu() {
  const { currentUser, isAuthenticated, authReady, signOut } = useData()
  const navigate = useNavigate()

  if (!authReady) {
    return <span className="inline-flex h-10 w-10 rounded-full bg-[#EBDDFA]" aria-hidden="true" />
  }

  if (!isAuthenticated) {
    return (
      <Link
        to="/login"
        className="inline-flex h-10 items-center justify-center rounded-full bg-[#EBDDFA] px-3 text-sm font-bold leading-none text-[#35124A] sm:px-4"
      >
        Entrar
      </Link>
    )
  }

  return (
    <DropdownMenu>
      <div className="flex items-center gap-1 sm:gap-3">
        <div className="hidden min-w-0 flex-col items-end sm:flex">
          <span className="max-w-[140px] truncate text-sm font-bold leading-none text-[#35124A]">
            {currentUser.name.split(' ')[0]}
          </span>
          <span className="mt-1 text-xs font-medium leading-none text-[#66547A]">
            {profilePersonaLabel(currentUser)}
          </span>
        </div>
        <Link
          to="/perfil"
          aria-label="Abrir meu perfil"
          className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-2 ring-[#FF6F59]/40 transition-shadow hover:ring-[#FF6F59] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F59]"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="h-10 w-10 object-cover"
          />
        </Link>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Menu do usuário"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#35124A] hover:bg-[#EBDDFA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6F59] sm:h-10 sm:w-10"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
      </div>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl p-2">
        <DropdownMenuLabel className="font-normal px-3 py-2">
          <p className="text-sm font-bold text-gray-900">{currentUser.name}</p>
          <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
          <div className="mt-2 flex items-center gap-1.5">
            <Badge className="bg-[#EBDDFA] text-[#35124A] hover:bg-[#EBDDFA] text-[10px]">
              {profilePersonaLabel(currentUser)}
            </Badge>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/perfil" className="cursor-pointer flex items-center gap-2.5 py-2">
            <UserRound className="w-4 h-4 text-[#FF6F59]" />
            <span>Meu perfil</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/pets" className="cursor-pointer flex items-center gap-2.5 py-2">
            <Dog className="w-4 h-4 text-[#FF6F59]" />
            <span>Meus Pets</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/reservations" className="cursor-pointer flex items-center gap-2.5 py-2">
            <CalendarDays className="w-4 h-4 text-[#FF6F59]" />
            <span>Minhas Reservas & Diário</span>
          </Link>
        </DropdownMenuItem>
        {canOperateAsHost(currentUser) ? (
          <DropdownMenuItem asChild>
            <Link to="/host" className="cursor-pointer flex items-center gap-2.5 py-2">
              <LayoutDashboard className="w-4 h-4 text-[#FF6F59]" />
              <span>Painel do Anfitrião</span>
            </Link>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem asChild>
            <Link to="/seja-anfitriao" className="cursor-pointer flex items-center gap-2.5 py-2">
              <LayoutDashboard className="w-4 h-4 text-[#FF6F59]" />
              <span>Seja um Anfitrião</span>
            </Link>
          </DropdownMenuItem>
        )}
        {canOperateAsVet(currentUser) ? (
          <DropdownMenuItem asChild>
            <Link to="/veterinario" className="cursor-pointer flex items-center gap-2.5 py-2">
              <Stethoscope className="w-4 h-4 text-[#FF6F59]" />
              <span>Área do veterinário</span>
            </Link>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem asChild>
            <Link to="/seja-veterinario" className="cursor-pointer flex items-center gap-2.5 py-2">
              <Stethoscope className="w-4 h-4 text-[#FF6F59]" />
              <span>Cadastro de veterinário</span>
            </Link>
          </DropdownMenuItem>
        )}
        {canOperateAsWalker(currentUser) ? (
          <DropdownMenuItem asChild>
            <Link to="/dog-walker" className="cursor-pointer flex items-center gap-2.5 py-2">
              <Footprints className="w-4 h-4 text-[#FF6F59]" />
              <span>Área do dog walker</span>
            </Link>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem asChild>
            <Link to="/seja-dog-walker" className="cursor-pointer flex items-center gap-2.5 py-2">
              <Footprints className="w-4 h-4 text-[#FF6F59]" />
              <span>Cadastro de dog walker</span>
            </Link>
          </DropdownMenuItem>
        )}
        {currentUser.isAdmin ? (
          <DropdownMenuItem asChild>
            <Link to="/admin" className="cursor-pointer flex items-center gap-2.5 py-2">
              <Shield className="w-4 h-4 text-[#FF6F59]" />
              <span>Painel administrativo</span>
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem asChild>
          <Link to="/reviews" className="cursor-pointer flex items-center gap-2.5 py-2">
            <Star className="w-4 h-4 text-[#FF6F59]" />
            <span>Minhas Avaliações</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={async () => {
            await signOut()
            navigate('/')
          }}
          className="cursor-pointer text-red-600 focus:text-red-700 flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
