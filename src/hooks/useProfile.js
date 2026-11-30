import { useAuth } from './useAuth.js'

export function useProfile() {
  const {
    user,
    profile,
    profileLoading,
    profileError,
    refreshProfile,
    updateProfile,
    createProfile,
  } = useAuth()

  return {
    user,
    profile,
    loading: profileLoading,
    error: profileError,
    refresh: refreshProfile,
    updateProfile,
    createProfile,
  }
}
