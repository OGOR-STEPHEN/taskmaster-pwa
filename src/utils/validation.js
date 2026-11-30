export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email) {
  if (!email.trim()) return 'Email is required.'
  if (!emailPattern.test(email.trim())) return 'Enter a valid email address.'
  return ''
}

export function validatePassword(password) {
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Password must be at least 8 characters.'
  return ''
}

export function validateDisplayName(displayName) {
  const value = displayName.trim()
  if (!value) return 'Display name is required.'
  if (value.length > 80) return 'Display name must be 80 characters or fewer.'
  return ''
}