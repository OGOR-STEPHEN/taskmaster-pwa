import { AlertTriangle, Inbox, LoaderCircle, Plus } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { TaskCard } from './TaskCard.jsx'

export function TaskList({
  tasks = [],
  loading = false,
  error = '',
  onRetry,
  onToggleComplete,
  onEdit,
  onDelete,
  onManageSeries,
  onEditSeriesScope,
  emptyTitle = 'No tasks yet',
  emptyMessage = 'Create your first task to get started.',
  onCreateTask,
}) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-surface-subtle/60 p-6">
        <div className="flex items-center justify-center gap-3 text-muted">
          <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span>Loading tasks...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-semibold">Unable to load tasks</p>
            <p className="mt-1 text-sm">{error}</p>
            {onRetry && (
              <div className="mt-3">
                <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
                  Retry
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (!tasks.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface-subtle/60 p-8">
        <div className="flex flex-col items-center justify-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">{emptyTitle}</h3>
            <p className="mt-1 text-sm text-muted">{emptyMessage}</p>
          </div>
          {onCreateTask && (
            <Button type="button" variant="secondary" size="sm" onClick={onCreateTask} className="mt-2">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create task
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="tm-task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDelete={onDelete}
          onManageSeries={onManageSeries}
          onEditSeriesScope={onEditSeriesScope}
        />
      ))}
    </div>
  )
}
