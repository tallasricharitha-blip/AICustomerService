import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader2 } from 'lucide-react'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div class="min-h-[70vh] flex items-center justify-center">
        <div class="flex flex-col items-center gap-3">
          <Loader2 class="w-8 h-8 text-indigo-500 animate-spin" />
          <p class="text-sm text-slate-400">Authenticating support session...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
