export function Toast({ variant = 'default', title, description, onClose, className = '' }) {
  return (
    <div className={`tm-toast tm-toast-${variant} ${className}`.trim()} role="status" aria-live="polite">
      <div>
        {title && <p className="tm-toast-title">{title}</p>}
        {description && <p className="tm-toast-description">{description}</p>}
      </div>
      {onClose && (
        <button type="button" className="tm-toast-close" onClick={onClose} aria-label="Dismiss notification">
          ×
        </button>
      )}
    </div>
  )
}
