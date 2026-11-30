import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function Dropdown({ label, children, className = '' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  return (
    <div className={`tm-dropdown ${className}`.trim()} ref={ref}>
      <button type="button" className="tm-button tm-button-secondary tm-dropdown-trigger" onClick={() => setOpen((current) => !current)} aria-expanded={open}>
        {label}
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && <div className="tm-dropdown-panel">{children}</div>}
    </div>
  )
}
