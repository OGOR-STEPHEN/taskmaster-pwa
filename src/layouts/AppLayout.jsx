import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Menu, X, Home, CalendarDays, User, Settings2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { Avatar } from '../components/ui/Avatar.jsx'
import { Button } from '../components/ui/Button.jsx'
import { BrandMark } from '../components/BrandMark.jsx'

const navLinks = [
  { to: '/', label: 'Dashboard', icon: Home },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings2 },
]

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, profile, signOut } = useAuth()
  const displayName = profile?.display_name || user?.user_metadata?.display_name || user?.email || 'Account'

  return (
    <div className="min-h-screen bg-bg text-foreground">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <NavLink to="/" className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary">
            <BrandMark className="tm-brand-mark-header" />
          </NavLink>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              className="tm-button tm-button-secondary inline-flex items-center gap-2 lg:hidden"
              onClick={() => setMobileOpen((current) => !current)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span className="text-sm">Menu</span>
            </button>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-6 pt-6 lg:flex-row lg:items-start">
          <aside className="hidden lg:block w-72 shrink-0">
            <div className="tm-card tm-shell-sidebar border-border p-5 space-y-6">
              <div className="flex items-center gap-3">
                <Avatar name={displayName} />
                <div className="min-w-0">
                  <p className="font-semibold truncate">{displayName}</p>
                  <p className="tm-meta truncate">{user?.email}</p>
                </div>
              </div>

              <nav className="space-y-2" aria-label="Main navigation">
                {navLinks.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                          isActive
                            ? 'tm-shell-nav-active'
                            : 'text-muted hover:bg-surface hover:text-foreground'
                        }`
                      }
                    >
                      <Icon className="tm-shell-nav-icon h-4 w-4 text-muted transition group-hover:text-brand-primary" aria-hidden="true" />
                      <span className="tm-shell-nav-text">{item.label}</span>
                    </NavLink>
                  )
                })}
              </nav>

              <Button type="button" variant="secondary" className="w-full" onClick={signOut}>
                Sign out
              </Button>
            </div>
          </aside>

          <main className="flex-1">
            <div className="flex flex-col gap-2 pb-6">
              <h1 className="tm-heading-2">Welcome back, {displayName.split(' ')[0]}</h1>
              <p className="tm-meta">Your calm task workspace starts here.</p>
            </div>
            <Outlet />
          </main>
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 bg-bg/95 p-4 backdrop-blur-sm lg:hidden">
            <div className="tm-card tm-mobile-nav h-full overflow-auto border-border p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar name={displayName} />
                  <div>
                    <p className="font-semibold">{displayName}</p>
                    <p className="tm-meta truncate">{user?.email}</p>
                  </div>
                </div>
                <button type="button" className="tm-button tm-button-ghost" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-8 space-y-2" aria-label="Mobile navigation">
                {navLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                        isActive
                          ? 'tm-shell-nav-active'
                          : 'text-muted hover:bg-surface hover:text-foreground'
                      }`
                    }
                  >
                    <item.icon className="tm-shell-nav-icon h-4 w-4 text-muted transition group-hover:text-brand-primary" aria-hidden="true" />
                    <span className="tm-shell-nav-text">{item.label}</span>
                  </NavLink>
                ))}
              </nav>
              <div className="mt-6 flex flex-col gap-3">
                <ThemeToggle />
                <div className="flex gap-3">
                  <Button type="button" variant="secondary" className="flex-1" onClick={() => { signOut(); setMobileOpen(false) }}>
                    Sign out
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
