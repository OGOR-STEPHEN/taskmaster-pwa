import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthCard, AuthLink, FormMessage, PasswordField, SubmitButton, TextField } from '../components/auth/AuthForm.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import { signUp, getFriendlyAuthError } from '../services/authService.js'
import { createProfile } from '../services/profileService.js'
import { validateDisplayName, validateEmail, validatePassword } from '../utils/validation.js'

export default function Register() {
  const navigate = useNavigate(); const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState(''); const [success, setSuccess] = useState(''); const [loading, setLoading] = useState(false)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  async function handleSubmit(event) {
    event.preventDefault(); setError(''); setSuccess('')
    const validationError = validateDisplayName(form.displayName) || validateEmail(form.email) || validatePassword(form.password) || (form.confirmPassword !== form.password ? 'Passwords must match.' : '')
    if (validationError) return setError(validationError)
    setLoading(true)
    const { data, error: signUpError } = await signUp(form)
    if (signUpError) { setLoading(false); return setError(getFriendlyAuthError(signUpError)) }
    if (data.user && data.session) {
      const { error: profileError } = await createProfile({ userId: data.user.id, displayName: form.displayName })
      if (profileError) { setLoading(false); return setError('Your account was created, but your profile could not be saved. Please contact support.') }
      setLoading(false); return navigate('/')
    }
    setLoading(false); setSuccess('Account created. Check your email to confirm your address before signing in.')
  }
  return <PublicLayout><AuthCard title="Create your account" description="Start with a calm foundation for your work." footer={<>Already have an account? <AuthLink to="/login">Sign in</AuthLink></>}>
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <TextField label="Display name" name="displayName" autoComplete="name" value={form.displayName} onChange={update} />
      <TextField label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} />
      <PasswordField label="Password" name="password" autoComplete="new-password" value={form.password} onChange={update} />
      <PasswordField label="Confirm password" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={update} />
      <FormMessage error={error} success={success} /><SubmitButton loading={loading}>Create account</SubmitButton>
    </form>
  </AuthCard></PublicLayout>
}
