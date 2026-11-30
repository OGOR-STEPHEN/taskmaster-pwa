import { CheckSquare } from 'lucide-react'

export function BrandMark({ className = '' }) {
  return (
    <span className={`tm-brand-mark ${className}`.trim()}>
      <CheckSquare className="tm-brand-mark-icon" aria-hidden="true" />
      <span className="tm-brand-mark-wordmark">TaskMaster</span>
    </span>
  )
}
