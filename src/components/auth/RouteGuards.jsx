import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function LoadingScreen() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream"
      role="status"
      aria-live="polite"
    >
      <div className="relative h-12 w-12" aria-hidden="true">
        <div className="absolute inset-0 rounded-full border-4 border-neutral-200" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-accent-500 border-t-transparent" />
      </div>
      <p className="text-sm font-medium text-neutral-600">Cargando…</p>
    </div>
  )
}

/*
 * Login lee el destino desde ?redirect=, no desde location.state,
 * así que armamos la URL completa para que el usuario vuelva a donde iba.
 */
function loginPathFor(location) {
  const target = `${location.pathname}${location.search}${location.hash}`
  return target === '/' ? '/login' : `/login?redirect=${encodeURIComponent(target)}`
}

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />

  if (!isAuthenticated) {
    return <Navigate to={loginPathFor(location)} state={{ from: location }} replace />
  }

  return <Outlet />
}

export function AdminRoute() {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />

  if (!isAuthenticated) {
    return <Navigate to={loginPathFor(location)} state={{ from: location }} replace />
  }

  if (!isAdmin) return <Navigate to="/" replace />

  return <Outlet />
}

export function CashierRoute() {
  const { isAuthenticated, isCashier, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />

  if (!isAuthenticated) {
    return <Navigate to={loginPathFor(location)} state={{ from: location }} replace />
  }

  if (!isCashier) return <Navigate to="/" replace />

  return <Outlet />
}