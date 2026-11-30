export function DashboardEmptyState({ title, message }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface-subtle/60 px-5 py-8 text-center">
      <div className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">Empty</div>
      <div>
        <p className="text-base font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-sm text-muted">{message}</p>
      </div>
    </div>
  )
}
