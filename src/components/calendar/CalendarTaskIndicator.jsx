import { Repeat } from 'lucide-react'
import { isTaskOverdue } from '../../utils/taskUtils.js'

export function CalendarTaskIndicator({ task }) {
  const isCompleted = task.status === 'completed'
  const isOverdue = !isCompleted && isTaskOverdue(task)
  const isRecurring = task.recurrence && task.recurrence !== 'none'

  return (
    <span className={`tm-calendar-task-indicator ${isCompleted ? 'tm-calendar-task-indicator--completed' : ''} ${isOverdue ? 'tm-calendar-task-indicator--overdue' : ''}`}>
      <span className="tm-calendar-task-indicator__dot" aria-hidden="true" />
      <span className="tm-calendar-task-indicator__title">{task.title}</span>
      {isRecurring && (
        <Repeat className="tm-calendar-task-indicator__recurrence" aria-hidden="true" />
      )}
    </span>
  )
}
