import { CalendarDays, Clock3, Pencil, Repeat, Trash2, List } from 'lucide-react'
import { Button } from '../ui/Button.jsx'

const priorityCopy = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

const recurrenceCopy = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
}

function formatDueDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function formatDueTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function getRelativeDate(value, now = new Date()) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  
  // Reset time components for date comparison
  const taskDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  
  if (taskDate.getTime() === today.getTime()) return 'Today'
  if (taskDate.getTime() === tomorrow.getTime()) return 'Tomorrow'
  
  const diffDays = Math.round((taskDate - today) / (1000 * 60 * 60 * 24))
  if (diffDays > 0 && diffDays <= 7) return `In ${diffDays} days`
  if (diffDays > 7) return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  
  return null
}

function checkIsOverdue(task, now = new Date()) {
  if (!task || !task.due_at || task.status === 'completed') return false
  const due = new Date(task.due_at)
  if (Number.isNaN(due.getTime())) return false
  return due.getTime() < now.getTime()
}

export function TaskCard({ task, onToggleComplete, onEdit, onDelete, onManageSeries, onEditSeriesScope }) {
  if (!task) return null

  const isCompleted = task.status === 'completed'
  const isOverdue = checkIsOverdue(task)
  const isRecurring = task.recurrence && task.recurrence !== 'none'
  const isSeriesMember = task.series_id && isRecurring
  const dueDate = task.due_at ? formatDueDate(task.due_at) : null
  const dueTime = task.due_at ? formatDueTime(task.due_at) : null
  const relativeDate = task.due_at ? getRelativeDate(task.due_at) : null

  function handleDelete() {
    if (typeof window === 'undefined') return
    const confirmed = window.confirm(`Delete "${task.title}"? This action cannot be undone.`)
    if (confirmed && onDelete) onDelete(task.id)
  }

  function handleManageSeries() {
    if (onManageSeries && isSeriesMember) {
      onManageSeries(task)
    }
  }

  function handleEdit() {
    if (onEditSeriesScope && isSeriesMember) {
      onEditSeriesScope(task)
    } else {
      onEdit?.(task)
    }
  }

  return (
    <article className={`tm-task-card ${isCompleted ? 'tm-task-card--completed' : ''} ${isOverdue ? 'tm-task-card--overdue' : ''} ${isSeriesMember ? 'tm-task-card--recurring' : ''}`}>
      <div className="tm-task-card__header">
        <label className="tm-task-check" aria-label={`Mark ${task.title} complete`}>
          <input
            type="checkbox"
            checked={isCompleted}
            onChange={() => onToggleComplete?.(task)}
            className="tm-checkbox-input"
          />
        </label>

        <div className="tm-task-body">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`tm-task-title ${isCompleted ? 'tm-task-title--completed' : ''}`}>{task.title}</h3>
            {isCompleted && (
              <span className="tm-status-chip tm-status-chip--success">
                Completed
                {isSeriesMember && <Repeat className="ml-1 h-3 w-3" aria-hidden="true" />}
              </span>
            )}
            {isOverdue && <span className="tm-status-chip tm-status-chip--overdue">Overdue</span>}
          </div>

          {task.description && <p className="tm-task-description">{task.description}</p>}

          {(dueDate || dueTime) && (
            <div className="tm-task-meta-row">
              {relativeDate && (
                <span className="tm-task-meta-item tm-task-meta-item--relative">
                  {relativeDate}
                </span>
              )}
              {dueDate && (
                <span className="tm-task-meta-item">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  {dueDate}
                </span>
              )}
              {dueTime && (
                <span className="tm-task-meta-item">
                  <Clock3 className="h-4 w-4" aria-hidden="true" />
                  {dueTime}
                </span>
              )}
              {recurrenceCopy[task.recurrence] && (
                <span className="tm-task-meta-item">
                  <Repeat className="h-4 w-4" aria-hidden="true" />
                  {recurrenceCopy[task.recurrence]}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="tm-task-actions">
          <Button type="button" variant="secondary" size="sm" onClick={handleEdit}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </Button>
          {isSeriesMember && (
            <Button type="button" variant="secondary" size="sm" onClick={handleManageSeries}>
              <List className="h-4 w-4" aria-hidden="true" />
              Manage series
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" className="tm-task-action-delete" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </Button>
        </div>
      </div>

      <div className="tm-task-card__footer">
        <span className={`tm-task-priority tm-task-priority--${task.priority || 'medium'}`}>
          {priorityCopy[task.priority] || 'Medium'} priority
        </span>
      </div>
    </article>
  )
}
