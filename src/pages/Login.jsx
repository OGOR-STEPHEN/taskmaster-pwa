import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout.jsx'
import { signIn, getFriendlyAuthError } from '../services/authService.js'
import { AuthCard, AuthLink, FormMessage, PasswordField, SubmitButton, TextField } from '../components/auth/AuthForm.jsx'
import { validateEmail, validatePassword } from '../utils/validation.js'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  async function handleSubmit(event) {
    event.preventDefault(); setError('')
    const emailError = validateEmail(form.email); const passwordError = validatePassword(form.password)
    if (emailError || passwordError) return setError(emailError || passwordError)
    setLoading(true)
    const { error: signInError } = await signIn(form)
    setLoading(false)
    if (signInError) return setError(getFriendlyAuthError(signInError))
    navigate(location.state?.from?.pathname || '/', { replace: true })
  }

  return <PublicLayout><AuthCard title="Welcome back" description="Sign in to continue to TaskMaster." footer={<>New to TaskMaster? <AuthLink to="/register">Create an account</AuthLink></>}>
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <TextField label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={update} />
      <div><PasswordField label="Password" value={form.password} onChange={update} /><div className="mt-2 text-right text-sm"><Link className="text-brand-primary hover:text-brand-primary-strong" to="/forgot-password">Forgot password?</Link></div></div>
      <FormMessage error={error} /><SubmitButton loading={loading}>Sign in</SubmitButton>
    </form>
  </AuthCard></PublicLayout>
}
