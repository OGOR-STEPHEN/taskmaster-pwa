import { supabase } from '../lib/supabase.js'

export async function signUp({ email, password, displayName }) {
  return supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
    },
  })
}

export async function signIn({ email, password }) {
  return supabase.auth.signInWithPassword({ email, password })
}

export async function signOut() {
  return supabase.auth.signOut()
}

export async function getCurrentUser() {
  return supabase.auth.getUser()
}

export async function getSession() {
  return supabase.auth.getSession()
}

export async function resetPassword(email) {
  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
}

export async function updatePassword(password) {
  return supabase.auth.updateUser({ password })
}

export function subscribeToAuthState(callback) {
  return supabase.auth.onAuthStateChange(callback)
}

export function getFriendlyAuthError(error) {
  const message = error?.message?.toLowerCase() ?? ''

  if (message.includes('invalid login credentials')) return 'The email or password is incorrect.'
  if (message.includes('email not confirmed')) return 'Please confirm your email before signing in.'
  if (message.includes('user already registered')) return 'An account with this email already exists.'
  if (message.includes('rate limit')) return 'Too many attempts. Please wait a moment and try again.'
  if (message.includes('password')) return 'That password does not meet the requirements.'
  if (message.includes('invalid email')) return 'Enter a valid email address.'

  return 'Something went wrong. Please try again.'
}
