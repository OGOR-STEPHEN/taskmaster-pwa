export function Checkbox({ id, label, checked, onChange, name, hint, error, className = '' }) {
  const inputId = id || name

  return (
    <div className={`tm-form-field tm-checkbox-field ${className}`.trim()}>
      <div className="tm-checkbox-row">
        <input
          id={inputId}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="tm-checkbox-input"
        />
        <label htmlFor={inputId} className="tm-checkbox-label">
          {label}
        </label>
      </div>
      {hint && <p className="tm-form-hint">{hint}</p>}
      {error && (
        <p className="tm-form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
