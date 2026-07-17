import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import type { User, Session, Factor } from '@supabase/supabase-js'
import { authService, type AALResult } from '../services/authService'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  mfaRequired: boolean
  mfaVerified: boolean
  enrolledFactors: Factor[]
  signUp: (email: string, password: string) => Promise<{ error: string | null }>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refreshMFAStatus: () => Promise<void>
  enrollTOTP: () => Promise<{ qrCode: string | null; error: string | null }>
  verifyTOTP: (factorId: string, code: string) => Promise<{ error: string | null }>
  unenrollMFA: (factorId: string) => Promise<{ error: string | null }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [mfaRequired, setMfaRequired] = useState(false)
  const [mfaVerified, setMfaVerified] = useState(false)
  const [enrolledFactors, setEnrolledFactors] = useState<Factor[]>([])

  const checkMFAStatus = useCallback(async () => {
    try {
      const { aal, error: aalError } = await authService.getMFAStatus()
      if (aalError || !aal) {
        setMfaRequired(false)
        setMfaVerified(false)
        return
      }

      const hasEnrolled = aal.nextLevel === 'aal2'
      setMfaRequired(hasEnrolled)
      setMfaVerified(aal.currentLevel === 'aal2')

      if (hasEnrolled || aal.currentLevel === 'aal2') {
        const { factors, error } = await authService.getEnrolledFactors()
        if (!error) setEnrolledFactors(factors)
      }
    } catch {
      setMfaRequired(false)
      setMfaVerified(false)
    }
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { session: initialSession } = await authService.getSession()
        setSession(initialSession)
        setUser(initialSession?.user ?? null)

        if (initialSession?.user) {
          await checkMFAStatus()
        }
      } catch {
        console.error('Error initializing auth')
      } finally {
        setLoading(false)
      }
    }

    initAuth()

    const { data: { subscription } } = authService.onAuthStateChange(async (event, newSession) => {
      setSession(newSession)
      setUser(newSession?.user ?? null)

      if (event === 'SIGNED_IN' && newSession?.user) {
        await checkMFAStatus()
      }
      if (event === 'SIGNED_OUT') {
        setMfaRequired(false)
        setMfaVerified(false)
        setEnrolledFactors([])
      }
    })

    return () => subscription.unsubscribe()
  }, [checkMFAStatus])

  const signUp = async (email: string, password: string) => {
    const { error } = await authService.signUp(email, password)
    return { error: error?.message || null }
  }

  const signIn = async (email: string, password: string) => {
    const { error } = await authService.signIn(email, password)
    if (error) return { error: error.message }
    return { error: null }
  }

  const signOut = async () => {
    await authService.signOut()
    setUser(null)
    setSession(null)
    setMfaRequired(false)
    setMfaVerified(false)
    setEnrolledFactors([])
  }

  const refreshMFAStatus = async () => {
    await checkMFAStatus()
  }

  const enrollTOTP = async () => {
    const { data, error } = await authService.enrollTOTP()
    if (error || !data) return { qrCode: null, error: error?.message || 'Erro ao criar fator MFA' }
    return { qrCode: data.totp.qr_code, error: null }
  }

  const verifyTOTP = async (factorId: string, code: string) => {
    const { error } = await authService.challengeAndVerify(factorId, code)
    if (error) return { error: error.message }
    await checkMFAStatus()
    return { error: null }
  }

  const unenrollMFA = async (factorId: string) => {
    const { error } = await authService.unenroll(factorId)
    if (error) return { error: error.message }
    await checkMFAStatus()
    return { error: null }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        mfaRequired,
        mfaVerified,
        enrolledFactors,
        signUp,
        signIn,
        signOut,
        refreshMFAStatus,
        enrollTOTP,
        verifyTOTP,
        unenrollMFA,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}