import { CalendarEmptyState } from './CalendarEmptyState.jsx'
import { TaskList } from '../tasks/TaskList.jsx'

export function SelectedDateTasks({ date, tasks, loading, error, onRetry, onToggleComplete, onEdit, onDelete, onManageSeries, onEditSeriesScope }) {
  const dateLabel = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date)

  return (
    <section className="tm-card tm-selected-date-panel p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Selected date</p>
          <h3 className="mt-1 text-lg font-semibold text-foreground">{dateLabel}</h3>
        </div>
        {!loading && !error && <span className="tm-meta">{tasks.length} task{tasks.length === 1 ? '' : 's'}</span>}
      </div>

      {loading && <TaskList tasks={[]} loading />}
      {error && <TaskList tasks={[]} error={error} onRetry={onRetry} />}
      {!loading && !error && tasks.length > 0 && (
        <TaskList
          tasks={tasks}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDelete={onDelete}
          onManageSeries={onManageSeries}
          onEditSeriesScope={onEditSeriesScope}
        />
      )}
      {!loading && !error && tasks.length === 0 && <CalendarEmptyState />}
    </section>
  )
}
