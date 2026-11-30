import { forwardRef } from 'react'

export const Button = forwardRef(({ children, variant = 'primary', size = 'md', className = '', ...props }, ref) => {
  const variantClass = {
    primary: 'tm-button-primary',
    secondary: 'tm-button-secondary',
    ghost: 'tm-button-ghost',
  }[variant]

  const sizeClass = {
    sm: 'tm-button-sm',
    md: 'tm-button-md',
    lg: 'tm-button-lg',
  }[size]

  return (
    <button
      ref={ref}
      className={`tm-button ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
})

Button.displayName = 'Button'
