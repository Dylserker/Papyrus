import type { ReactNode } from 'react'
import { Navigate } from 'react-router'

interface ProtectedRouteProps {
  children: ReactNode
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  // Non relié au backend pour l'instant : état simulé via localStorage
  const isAuthenticated = localStorage.getItem('papyrus_auth') === 'true'

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
