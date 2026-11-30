import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import {
  getCurrentUser,
  getSession,
  resetPassword,
  signIn,
  signOut,
  signUp,
  subscribeToAuthState,
  updatePassword,
} from '../services/authService.js'
import { createProfile as createProfileRecord, getProfile, updateProfile as saveProfile } from '../services/profileService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [profileError, setProfileError] = useState('')

  useEffect(() => {
    let mounted = true

    async function initializeSession() {
      const { data, error } = await getSession()
      if (error) console.warn('Unable to restore the Supabase session.')
      if (mounted) {
        setSession(data.session ?? null)
        setUser(data.session?.user ?? null)
        setLoading(false)
      }
    }

    initializeSession()
    const { data: listener } = subscribeToAuthState((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let mounted = true

    async function loadProfile() {
      if (!user) {
        setProfile(null)
        setProfileError('')
        setProfileLoading(false)
        return
      }

      setProfileLoading(true)
      setProfileError('')
      const { data, error } = await getProfile(user.id)

      if (!mounted) return
      if (error || !data) {
        setProfile(null)
        setProfileError(error ? 'Your profile could not be loaded. Please try again.' : 'Your profile record has not been created yet.')
      } else {
        setProfile(data)
      }
      setProfileLoading(false)
    }

    loadProfile().catch(() => {
      if (!mounted) return
      setProfile(null)
      setProfileError('Your profile could not be loaded. Please try again.')
      setProfileLoading(false)
    })

    return () => {
      mounted = false
    }
  }, [user])

  const refreshProfile = useCallback(async () => {
    if (!user) return null
    setProfileLoading(true)
    setProfileError('')
    const { data, error } = await getProfile(user.id)
    if (error || !data) {
      setProfileError('Your profile could not be loaded. Please try again.')
      setProfileLoading(false)
      return null
    }
    setProfile(data)
    setProfileLoading(false)
    return data
  }, [user])

  const createCurrentProfile = useCallback(async () => {
    if (!user) throw new Error('Authentication required.')
    const displayName = user.user_metadata?.display_name || user.email || 'Account'
    const { data, error } = await createProfileRecord({ userId: user.id, displayName })
    if (error) throw error
    setProfile(data)
    setProfileError('')
    return data
  }, [user])

  const updateCurrentProfile = useCallback(async (updates) => {
    if (!user) throw new Error('Authentication required.')
    const { data, error } = await saveProfile(user.id, updates)
    if (error) throw error
    setProfile(data)
    return data
  }, [user])

  const value = useMemo(() => ({
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    getCurrentUser,
    getSession,
    resetPassword,
    updatePassword,
    profile,
    profileLoading,
    profileError,
    refreshProfile,
    updateProfile: updateCurrentProfile,
    createProfile: createCurrentProfile,
  }), [loading, session, user, profile, profileLoading, profileError, refreshProfile, updateCurrentProfile, createCurrentProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export { AuthContext }
