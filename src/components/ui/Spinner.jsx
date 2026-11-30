export function Spinner({ size = 'md', className = '' }) {
  const sizeClass = size === 'sm' ? 'tm-spinner-sm' : size === 'lg' ? 'tm-spinner-lg' : 'tm-spinner-md'
  return <div className={`tm-spinner ${sizeClass} ${className}`.trim()} aria-hidden="true" />
}
