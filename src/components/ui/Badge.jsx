export function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`tm-badge tm-badge-${variant} ${className}`.trim()}>{children}</span>
  )
}
