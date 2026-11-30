import { AlertCircle, CheckCircle2, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BrandMark } from '../../components/BrandMark.jsx'

export function AuthCard({ title, description, children, footer }) {
  return (
    <section className="tm-card w-full max-w-md p-6 sm:p-8">
      <div className="mb-7 space-y-4">
        <BrandMark className="tm-brand-mark-card" />
        <div>
          <h1 className="tm-heading-1">{title}</h1>
          <p className="tm-meta mt-2">{description}</p>
        </div>
      </div>
      {children}
      {footer && <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted">{footer}</div>}
    </section>
  )
}

export function PasswordField({ label, value, onChange, name = 'password', autoComplete = 'current-password' }) {
  const [visible, setVisible] = useState(false)
  return (
    <label className="tm-form-field">
      <span className="tm-form-label">{label}</span>
      <div className="tm-input-wrapper">
        <input
          className="tm-input tm-input-password"
          type={visible ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
        />
        <button type="button" onClick={() => setVisible((current) => !current)} className="tm-input-action" aria-label={visible ? 'Hide password' : 'Show password'}>
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </label>
  )
}

export function TextField({ label, type = 'text', value, onChange, name, autoComplete }) {
  return (
    <label className="tm-form-field">
      <span className="tm-form-label">{label}</span>
      <input
        className="tm-input"
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
      />
    </label>
  )
}

export function FormMessage({ error, success }) {
  if (!error && !success) return null
  return (
    <p className={`tm-form-message ${error ? 'tm-form-message--error' : 'tm-form-message--success'}`} role={error ? 'alert' : 'status'}>
      {error ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
      {error || success}
    </p>
  )
}

export function SubmitButton({ children, loading }) {
  return <button type="submit" disabled={loading} className="tm-button tm-button-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-60">{loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}{children}</button>
}

export function AuthLink({ to, children }) {
  return <Link className="font-medium text-brand-primary hover:text-brand-primary-strong" to={to}>{children}</Link>
}