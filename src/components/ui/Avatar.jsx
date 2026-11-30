export function Avatar({ name = 'TM', src, className = '' }) {
  const initials = src
    ? null
    : name
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()

  return (
    <div className={`tm-avatar ${className}`.trim()}>
      {src ? <img src={src} alt={name} /> : initials}
    </div>
  )
}
