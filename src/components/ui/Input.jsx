import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function Input({ id, label, hint, error, type = 'text', value, onChange, name, autoComplete, required = true, className = '' }) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (visible ? 'text' : 'password') : type
  const inputId = id || name

  return (
    <label htmlFor={inputId} className="tm-form-field">
      <span className="tm-form-label">{label}</span>
      <div className="tm-input-wrapper">
        <input
          id={inputId}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required={required}
          className={`tm-input ${isPassword ? 'tm-input-password' : ''} ${error ? 'tm-input-error' : ''} ${className}`.trim()}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            className="tm-input-action"
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        )}
      </div>
      {hint && <p className="tm-form-hint">{hint}</p>}
      {error && (
        <p className="tm-form-error" role="alert">
          {error}
        </p>
      )}
    </label>
  )
}
