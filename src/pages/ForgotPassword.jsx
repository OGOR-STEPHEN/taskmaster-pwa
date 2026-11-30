import { useState } from 'react'
import PublicLayout from '../layouts/PublicLayout.jsx'
import { resetPassword, getFriendlyAuthError } from '../services/authService.js'
import { AuthCard, AuthLink, FormMessage, SubmitButton, TextField } from '../components/auth/AuthForm.jsx'
import { validateEmail } from '../utils/validation.js'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    const emailError = validateEmail(email)
    if (emailError) return setError(emailError)
    setLoading(true)
    const { error: resetError } = await resetPassword(email.trim())
    setLoading(false)
    if (resetError) return setError(getFriendlyAuthError(resetError))
    setSuccess('If an account exists for that email, a password reset link is on its way.')
  }

  return <PublicLayout><AuthCard title="Reset your password" description="We will send a secure reset link to your email." footer={<><AuthLink to="/login">Back to sign in</AuthLink></>}>
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <TextField label="Email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      <FormMessage error={error} success={success} />
      <SubmitButton loading={loading}>Send reset link</SubmitButton>
    </form>
  </AuthCard></PublicLayout>
}
