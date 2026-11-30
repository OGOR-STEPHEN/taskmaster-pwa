import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout.jsx'
import { updatePassword, getFriendlyAuthError } from '../services/authService.js'
import { AuthCard, AuthLink, FormMessage, PasswordField, SubmitButton } from '../components/auth/AuthForm.jsx'
import { validatePassword } from '../utils/validation.js'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    const validationError = validatePassword(form.password) || (form.password !== form.confirmPassword ? 'Passwords must match.' : '')
    if (validationError) return setError(validationError)
    setLoading(true)
    const { error: updateError } = await updatePassword(form.password)
    setLoading(false)
    if (updateError) return setError(getFriendlyAuthError(updateError))
    setSuccess('Your password has been updated. You can now sign in with your new password.')
    setTimeout(() => navigate('/login', { replace: true }), 1200)
  }

  return <PublicLayout><AuthCard title="Choose a new password" description="Use at least 8 characters for your new password." footer={<><AuthLink to="/login">Back to sign in</AuthLink></>}>
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <PasswordField label="New password" name="password" autoComplete="new-password" value={form.password} onChange={update} />
      <PasswordField label="Confirm password" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={update} />
      <FormMessage error={error} success={success} />
      <SubmitButton loading={loading}>Update password</SubmitButton>
    </form>
  </AuthCard></PublicLayout>
}
