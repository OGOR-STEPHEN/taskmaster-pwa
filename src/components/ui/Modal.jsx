import { useEffect } from 'react'
import { X } from 'lucide-react'

export function Modal({ open, title, onClose, children, footer, className = '' }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose?.()
    }

    if (open) {
      window.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="tm-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="tm-modal-title">
      <div className={`tm-modal ${className}`.trim()}>
        <div className="tm-modal-header">
          <div>
            <h2 id="tm-modal-title" className="tm-heading-2">
              {title}
            </h2>
          </div>
          <button type="button" className="tm-button tm-button-ghost tm-modal-close" onClick={onClose} aria-label="Close modal">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="tm-modal-body">{children}</div>
        {footer && <div className="tm-modal-footer">{footer}</div>}
      </div>
    </div>
  )
}
