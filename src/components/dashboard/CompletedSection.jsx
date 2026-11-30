import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { DashboardEmptyState } from './DashboardEmptyState.jsx'
import { TaskList } from '../tasks/TaskList.jsx'

export function CompletedSection({ tasks, loading, error, onRetry, onToggleComplete, onEdit, onDelete, onManageSeries, onEditSeriesScope }) {
  const [expanded, setExpanded] = useState(true)

  return (
    <section className="tm-card tm-completed-section p-4 sm:p-5">
      <button
        type="button"
        className="mb-4 flex w-full items-center justify-between gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        onClick={() => setExpanded((current) => !current)}
        aria-expanded={expanded}
        aria-controls="completed-task-list"
      >
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">Completed</h3>
        <span className="inline-flex items-center gap-2 text-sm font-medium text-muted">
          {tasks.length} completed tasks
          {expanded ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
        </span>
      </button>

      {expanded && (
        <div id="completed-task-list">
          {loading ? (
            <TaskList tasks={[]} loading={true} />
          ) : error ? (
            <TaskList tasks={[]} error={error} onRetry={onRetry} />
          ) : tasks.length ? (
            <TaskList
              tasks={tasks}
              loading={false}
              onToggleComplete={onToggleComplete}
              onEdit={onEdit}
              onDelete={onDelete}
              onManageSeries={onManageSeries}
              onEditSeriesScope={onEditSeriesScope}
              emptyTitle="No completed tasks yet"
              emptyMessage="Finished items will appear here."
            />
          ) : (
            <DashboardEmptyState title="No completed tasks yet" message="Finished work will appear here." />
          )}
        </div>
      )}
    </section>
  )
}
