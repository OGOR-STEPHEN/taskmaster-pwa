export function Tooltip({ label, children, className = '' }) {
  return (
    <span className={`tm-tooltip ${className}`.trim()} data-tooltip={label}>
      {children}
    </span>
  )
}
