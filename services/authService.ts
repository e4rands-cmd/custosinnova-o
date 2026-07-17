import { supabase } from './supabaseClient'
import type { User, AuthError, Session, Factor, AuthFlowMFAEnrollTOTP } from '@supabase/supabase-js'

export interface AuthResult {
  data: {
    user: User | null
    session: Session | null
  } | null
  error: AuthError | null
}

export interface MFAEnrollResult {
  data: AuthFlowMFAEnrollTOTP | null
  error: AuthError | null
}

export interface MFAVerifyResult {
  data: {
    id: string
    totpuri: string
    verified: boolean
  } | null
  error: AuthError | null
}

export interface AALResult {
  currentLevel: string | null
  nextLevel: string | null
  currentFactor: Factor | null
  nextFactor: Factor | null
}

export const authService = {
  async signUp(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
      },
    })
    return { data, error }
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  },

  async signOut(): Promise<{ error: AuthError | null }> {
    const { error } = await supabase.auth.signOut()
    return { error }
  },

  async getSession(): Promise<{ session: Session | null; error: AuthError | null }> {
    const { data, error } = await supabase.auth.getSession()
    return { session: data.session, error }
  },

  async getUser(): Promise<{ user: User | null; error: AuthError | null }> {
    const { data, error } = await supabase.auth.getUser()
    return { user: data.user, error }
  },

  async getMFAStatus(): Promise<{ aal: AALResult | null; error: AuthError | null }> {
    const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (error) return { aal: null, error }

    return {
      aal: {
        currentLevel: data.currentLevel,
        nextLevel: data.nextLevel,
        currentFactor: data.currentFactor,
        nextFactor: data.nextFactor,
      },
      error: null,
    }
  },

  async getEnrolledFactors(): Promise<{ factors: Factor[]; error: AuthError | null }> {
    const { data, error } = await supabase.auth.mfa.listFactors()
    if (error) return { factors: [], error }
    return { factors: data.totp, error: null }
  },

  async enrollTOTP(): Promise<MFAEnrollResult> {
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Custos de Inovação',
    })
    return { data, error }
  },

  async challengeAndVerify(factorId: string, code: string): Promise<MFAVerifyResult> {
    const { data, error } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code,
    })
    return { data, error }
  },

  async unenroll(factorId: string): Promise<{ error: AuthError | null }> {
    const { error } = await supabase.auth.mfa.unenroll({ factorId })
    return { error }
  },

  onAuthStateChange(callback: (event: string, session: Session | null) => void) {
    return supabase.auth.onAuthStateChange(callback)
  },
}