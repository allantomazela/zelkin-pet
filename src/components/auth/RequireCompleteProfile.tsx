import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useData } from '@/context/DataContext'
import { needsTutorRegistration } from '@/lib/registrationAccess'

export function RequireCompleteProfile() {
  const { currentUser, authReady } = useData()
  const location = useLocation()

  if (!authReady) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Carregando sua sessão...</p>
  }

  if (needsTutorRegistration(currentUser)) {
    return <Navigate to="/cadastro" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
