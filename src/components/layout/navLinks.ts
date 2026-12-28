import { CalendarDays, Compass, Dog, Footprints, LayoutDashboard, Star, Stethoscope } from 'lucide-react'
import { canOperateAsHost } from '@/lib/registrationAccess'
import type { User } from '@/types'

export const NAV_LINKS = [
  { label: 'Explorar', path: '/', icon: Compass },
  { label: 'Veterinários', path: '/veterinarios', icon: Stethoscope },
  { label: 'Dog walkers', path: '/dog-walkers', icon: Footprints },
  { label: 'Meus Pets', path: '/pets', icon: Dog },
  { label: 'Viagens & Chat', path: '/reservations', icon: CalendarDays },
  { label: 'Painel do Anfitrião', path: '/host', icon: LayoutDashboard },
  { label: 'Avaliações', path: '/reviews', icon: Star },
] as const

export function getPublicNavLinks(user: User) {
  return NAV_LINKS.filter((link) => {
    if (link.path === '/reviews') return false
    if (link.path === '/host') return canOperateAsHost(user)
    return true
  })
}

export function isNavActive(pathname: string, path: string) {
  return path === '/' ? pathname === '/' : pathname.startsWith(path)
}
