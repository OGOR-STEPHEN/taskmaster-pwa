import { Laptop2, Moon, SunMedium } from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '../hooks/useTheme.js'

export default function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)

  const displayIcon =
    resolvedTheme === 'dark' ? (
      <Moon className="h-4 w-4" />
    ) : resolvedTheme === 'light' ? (
      <SunMedium className="h-4 w-4" />
    ) : (
      <Laptop2 className="h-4 w-4" />
    )

  const label = theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light'

  return (
    <div className="tm-dropdown">
      <button
        type="button"
        className="tm-button tm-button-secondary tm-dropdown-trigger"
        onClick={() => setMenuOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
      >
        {displayIcon}
        <span className="hidden sm:inline">{label}</span>
      </button>
      {menuOpen && (
        <div className="tm-dropdown-panel" role="menu">
          <button type="button" className="tm-dropdown-item" onClick={() => { setTheme('light'); setMenuOpen(false) }}>
            Light
          </button>
          <button type="button" className="tm-dropdown-item" onClick={() => { setTheme('dark'); setMenuOpen(false) }}>
            Dark
          </button>
          <button type="button" className="tm-dropdown-item" onClick={() => { setTheme('system'); setMenuOpen(false) }}>
            System
          </button>
        </div>
      )}
    </div>
  )
}
