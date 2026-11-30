export function Card({ as: Component = 'section', className = '', children, ...props }) {
  return (
    <Component className={`tm-card ${className}`.trim()} {...props}>
      {children}
    </Component>
  )
}
