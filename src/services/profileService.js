import { supabase } from '../lib/supabase.js'
import { getSession } from './authService.js'

async function getAuthenticatedUserId() {
  const { data, error } = await getSession()
  if (error) throw error
  if (!data.session?.user?.id) throw new Error('Authentication required.')
  return data.session.user.id
}

export async function createProfile({ userId, displayName, avatarUrl = null }) {
  const authenticatedUserId = await getAuthenticatedUserId()
  if (authenticatedUserId !== userId) throw new Error('You can only create your own profile.')

  return supabase.from('profiles').insert({
    user_id: userId,
    display_name: displayName,
    avatar_url: avatarUrl,
  }).select().single()
}

export async function getProfile(userId) {
  const authenticatedUserId = await getAuthenticatedUserId()
  if (authenticatedUserId !== userId) throw new Error('You can only view your own profile.')

  return supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle()
}

export async function updateProfile(userId, updates) {
  const authenticatedUserId = await getAuthenticatedUserId()
  if (authenticatedUserId !== userId) throw new Error('You can only update your own profile.')

  return supabase.from('profiles').update(updates).eq('user_id', userId).select().single()
}
