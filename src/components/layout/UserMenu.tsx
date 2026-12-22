import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronDown, Dog, LayoutDashboard, LogOut, Star } from 'lucide-react'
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

export function UserMenu() {
  const { currentUser, signOut } = useData()
  const navigate = useNavigate()

  if (!currentUser.id) {
    return (
      <Link
        to="/login"
        className="text-sm font-bold text-[#35124A] bg-[#EBDDFA] px-4 py-2 rounded-full"
      >
        Entrar
      </Link>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Menu do usuário"
          className="flex items-center gap-2 border border-gray-200 hover:border-gray-300 rounded-full pl-3 pr-2 py-1.5 shadow-sm hover:shadow transition-all bg-white"
        >
          <div className="flex flex-col text-left mr-1 hidden sm:block">
            <span className="text-xs font-bold text-[#35124A] leading-none">
              {currentUser.name.split(' ')[0]}
            </span>
            <span className="text-[10px] text-gray-500 font-medium">
              {currentUser.canHost ? 'Anfitrião' : 'Tutor'}
            </span>
          </div>
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-[#FF6F59]/40"
          />
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl p-2">
        <DropdownMenuLabel className="font-normal px-3 py-2">
          <p className="text-sm font-bold text-gray-900">{currentUser.name}</p>
          <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
          <div className="mt-2 flex items-center gap-1.5">
            <Badge className="bg-[#EBDDFA] text-[#35124A] hover:bg-[#EBDDFA] text-[10px]">
              {currentUser.canHost ? 'Anfitrião' : 'Tutor'}
            </Badge>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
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
        <DropdownMenuItem asChild>
          <Link to="/host" className="cursor-pointer flex items-center gap-2.5 py-2">
            <LayoutDashboard className="w-4 h-4 text-[#FF6F59]" />
            <span>Painel do Anfitrião</span>
          </Link>
        </DropdownMenuItem>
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
