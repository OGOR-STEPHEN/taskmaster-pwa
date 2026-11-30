import { TaskList } from '../tasks/TaskList.jsx'

export function TaskSection({
  title,
  count,
  tasks,
  loading,
  error,
  emptyTitle,
  emptyMessage,
  onRetry,
  onToggleComplete,
  onEdit,
  onDelete,
  onManageSeries,
  onEditSeriesScope,
  onCreateTask,
}) {
  return (
    <section className="tm-card tm-task-section p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">{title}</h3>
        {typeof count === 'number' && <span className="text-sm font-medium text-muted">{count}</span>}
      </div>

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
          emptyTitle={emptyTitle}
          emptyMessage={emptyMessage}
        />
      ) : (
        <TaskList
          tasks={[]}
          loading={false}
          emptyTitle={emptyTitle}
          emptyMessage={emptyMessage}
          onCreateTask={onCreateTask}
        />
      )}
    </section>
  )
}
