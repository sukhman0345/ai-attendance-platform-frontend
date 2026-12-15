import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '@/context/SessionContext'

/** Routes below this need a signed-in user; others are sent to /login and brought back afterwards. */
export function RequireAuth() {
  const { signedIn } = useSession()
  const location = useLocation()
  if (!signedIn) {
    const next = location.pathname + location.search
    return <Navigate to={next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`} replace />
  }
  return <Outlet />
}
