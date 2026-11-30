import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Flag,
  Laptop2,
  Moon,
  SunMedium,
  User,
} from 'lucide-react'
import { useTheme } from '../hooks/useTheme.js'
import { useProfile } from '../hooks/useProfile.js'
import { usePreferences } from '../hooks/usePreferences.js'
import { Avatar } from '../components/ui/Avatar.jsx'
import { Badge } from '../components/ui/Badge.jsx'

const themeOptions = [
  {
    id: 'system',
    label: 'System',
    description: 'Syncs automatically with your operating system appearance',
    icon: Laptop2,
  },
  {
    id: 'light',
    label: 'Light',
    description: 'Clean light background with dark typography',
    icon: SunMedium,
  },
  {
    id: 'dark',
    label: 'Dark',
    description: 'Deep neutral background for reduced eye strain',
    icon: Moon,
  },
]

const priorityOptions = ['low', 'medium', 'high']

export default function Settings() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { user, profile } = useProfile()
  const { weekStart, setWeekStart, defaultPriority, setDefaultPriority } = usePreferences()
  const displayName = profile?.display_name || user?.user_metadata?.display_name || user?.email || 'Account'

  const detectedTimeZone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time'
    } catch {
      return 'Local time'
    }
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Preferences</p>
        <h2 className="mt-2 tm-heading-2">Settings</h2>
        <p className="mt-2 max-w-2xl tm-meta">
          Manage your interface appearance, application preferences, and view account details.
        </p>
      </div>

      {/* Appearance Section */}
      <section className="tm-card p-5 sm:p-6" aria-labelledby="appearance-heading">
        <div className="mb-5">
          <h3 id="appearance-heading" className="text-lg font-semibold text-foreground">
            Appearance
          </h3>
          <p className="mt-1 text-sm text-muted">
            Customize how TaskMaster looks on this device.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Theme selection">
          {themeOptions.map((option) => {
            const Icon = option.icon
            const isSelected = theme === option.id

            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setTheme(option.id)}
                className={`flex flex-col items-start justify-between rounded-xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                  isSelected
                    ? 'border-brand-primary bg-surface-subtle shadow-sm ring-1 ring-brand-primary'
                    : 'border-border bg-surface hover:border-muted hover:bg-surface-subtle/50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                      isSelected
                        ? 'bg-brand-primary text-white'
                        : 'bg-surface-subtle text-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  {isSelected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-primary text-white">
                      <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <p className="font-semibold text-foreground">{option.label}</p>
                  <p className="mt-1 text-xs text-muted leading-relaxed">{option.description}</p>
                </div>
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
          <span>
            Active mode: <strong className="text-foreground capitalize">{resolvedTheme}</strong>
          </span>
          {theme === 'system' && <span>(Matched from system preference)</span>}
        </div>
      </section>

      {/* Preferences Section */}
      <section className="tm-card p-5 sm:p-6" aria-labelledby="preferences-heading">
        <div className="mb-5">
          <h3 id="preferences-heading" className="text-lg font-semibold text-foreground">
            Preferences
          </h3>
          <p className="mt-1 text-sm text-muted">
            Application defaults and task scheduling configuration.
          </p>
        </div>

        <div className="divide-y divide-border border-y border-border">
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-muted">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">First day of week</p>
                <p className="text-xs text-muted">
                  Choose whether the monthly calendar grid begins on Monday or Sunday.
                </p>
              </div>
            </div>
            <div
              className="inline-flex rounded-lg border border-border bg-surface-subtle p-1 self-start sm:self-center"
              role="radiogroup"
              aria-label="First day of week"
            >
              <button
                type="button"
                role="radio"
                aria-checked={weekStart === 'monday'}
                onClick={() => setWeekStart('monday')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                  weekStart === 'monday'
                    ? 'bg-surface text-foreground shadow-sm ring-1 ring-border'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                Monday
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={weekStart === 'sunday'}
                onClick={() => setWeekStart('sunday')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                  weekStart === 'sunday'
                    ? 'bg-surface text-foreground shadow-sm ring-1 ring-border'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                Sunday
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-muted">
                <Flag className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Default task priority</p>
                <p className="text-xs text-muted">
                  Initial priority assigned when creating a new task.
                </p>
              </div>
            </div>
            <div
              className="inline-flex rounded-lg border border-border bg-surface-subtle p-1 self-start sm:self-center"
              role="radiogroup"
              aria-label="Default task priority"
            >
              {priorityOptions.map((priority) => (
                <button
                  key={priority}
                  type="button"
                  role="radio"
                  aria-checked={defaultPriority === priority}
                  onClick={() => setDefaultPriority(priority)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                    defaultPriority === priority
                      ? 'bg-surface text-foreground shadow-sm ring-1 ring-border'
                      : 'text-muted hover:text-foreground'
                  }`}
                >
                  {priority}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-muted">
                <Clock3 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Time display</p>
                <p className="text-xs text-muted">
                  Task due dates and scheduling use your local device timezone.
                </p>
              </div>
            </div>
            <div className="self-start sm:self-center">
              <Badge variant="default">{detectedTimeZone}</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Account Information Section */}
      <section className="tm-card p-5 sm:p-6" aria-labelledby="account-heading">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 id="account-heading" className="text-lg font-semibold text-foreground">
              Account
            </h3>
            <p className="mt-1 text-sm text-muted">
              Signed-in account details and profile link.
            </p>
          </div>
          <Link
            to="/profile"
            className="tm-button tm-button-secondary tm-button-sm self-start inline-flex items-center gap-2"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span>Manage profile</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-subtle/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={displayName} />
            <div className="min-w-0">
              <p className="font-semibold text-foreground truncate">{displayName}</p>
              <p className="text-sm text-muted truncate">{user?.email || 'Email unavailable'}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

