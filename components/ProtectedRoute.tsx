import type { ReactNode } from 'react'
import { useAuth } from '../contexts/AuthContext'
import AuthScreen from './AuthScreen'
import TwoFactorVerify from './TwoFactorVerify'

interface ProtectedRouteProps {
  children: ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading, mfaRequired, mfaVerified } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">A carregar...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthScreen />
  }

  if (mfaRequired && !mfaVerified) {
    return <TwoFactorVerify />
  }

  return <>{children}</>
}