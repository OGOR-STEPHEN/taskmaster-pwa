import { CalendarDays } from 'lucide-react'

export function CalendarEmptyState({ title = 'Nothing scheduled', message = 'Select another date or create a task from the dashboard.' }) {
  return (
    <div className="tm-calendar-empty rounded-xl border border-dashed border-border bg-surface-subtle/60 px-5 py-8 text-center">
      <CalendarDays className="mx-auto mb-3 h-5 w-5 text-brand-primary" aria-hidden="true" />
      <p className="text-base font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-sm text-muted">{message}</p>
    </div>
  )
}
