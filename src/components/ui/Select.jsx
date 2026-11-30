export function Select({ id, label, value, onChange, name, children, error, hint, className = '' }) {
  const selectId = id || name

  return (
    <label htmlFor={selectId} className="tm-form-field">
      <span className="tm-form-label">{label}</span>
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        className={`tm-select ${error ? 'tm-input-error' : ''} ${className}`.trim()}
      >
        {children}
      </select>
      {hint && <p className="tm-form-hint">{hint}</p>}
      {error && (
        <p className="tm-form-error" role="alert">
          {error}
        </p>
      )}
    </label>
  )
}
