import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useData } from '@/context/DataContext'

export function RequireAuth() {
  const { isAuthenticated, authReady } = useData()
  const location = useLocation()

  if (!authReady) {
    return <p className="px-4 py-16 text-center text-[#66547A]">Carregando sua sessão...</p>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
