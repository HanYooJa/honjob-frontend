import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute() {
  const { isLoggedIn } = useAuth()

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
