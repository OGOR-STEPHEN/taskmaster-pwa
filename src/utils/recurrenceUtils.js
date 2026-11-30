const RECURRENCE_VALUES = ['none', 'daily', 'weekly', 'monthly']

function toValidDate(value) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate()
}

function nextLocalDate(date, recurrence, anchorDay) {
  const next = new Date(date)

  if (recurrence === 'daily') {
    next.setDate(next.getDate() + 1)
    return next
  }

  if (recurrence === 'weekly') {
    next.setDate(next.getDate() + 7)
    return next
  }

  if (recurrence === 'monthly') {
    const originalDay = anchorDay || next.getDate()
    next.setDate(1)
    next.setMonth(next.getMonth() + 1)
    next.setDate(Math.min(originalDay, daysInMonth(next.getFullYear(), next.getMonth())))
    return next
  }

  return null
}

export function isValidRecurrence(recurrence) {
  return RECURRENCE_VALUES.includes(recurrence)
}

export function isValidRecurrenceDate(task) {
  return Boolean(task?.due_at && toValidDate(task.due_at) && task.recurrence && task.recurrence !== 'none' && isValidRecurrence(task.recurrence))
}

export function nextDueDateForTask(task, recurrence = task?.recurrence) {
  const dueDate = toValidDate(task?.due_at)
  if (!dueDate || !recurrence || recurrence === 'none' || !isValidRecurrence(recurrence)) return null

  const next = nextLocalDate(dueDate, recurrence, task.recurrence_anchor_day)
  return next ? next.toISOString() : null
}

export function buildNextOccurrence(task) {
  if (!isValidRecurrenceDate(task)) return null

  const due_at = nextDueDateForTask(task)
  if (!due_at) return null

  return {
    user_id: task.user_id,
    series_id: task.series_id,
    recurrence_anchor_day: task.recurrence_anchor_day || new Date(task.due_at).getDate(),
    title: task.title,
    description: task.description,
    priority: task.priority,
    recurrence: task.recurrence,
    status: 'active',
    completed_at: null,
    due_at,
  }
}

export function generateSeriesOccurrences(baseTask, recurrence, count = 1, fromDate = null) {
  if (!isValidRecurrence(recurrence) || recurrence === 'none') return []
  if (!baseTask?.due_at || !baseTask?.series_id) return []

  const occurrences = []
  let currentDueDate = fromDate ? new Date(fromDate) : new Date(baseTask.due_at)

  for (let i = 0; i < count; i++) {
    const nextDate = nextLocalDate(currentDueDate, recurrence, baseTask.recurrence_anchor_day)
    if (!nextDate) break

    const due_at = nextDate.toISOString()
    occurrences.push({
      user_id: baseTask.user_id,
      series_id: baseTask.series_id,
      recurrence_anchor_day: baseTask.recurrence_anchor_day || new Date(baseTask.due_at).getDate(),
      title: baseTask.title,
      description: baseTask.description,
      priority: baseTask.priority,
      recurrence: recurrence,
      status: 'active',
      completed_at: null,
      due_at,
    })

    currentDueDate = nextDate
  }

  return occurrences
}

export function getFutureSeriesDate(currentDueAt, recurrence, anchorDay, offset = 1) {
  if (!isValidRecurrence(recurrence) || recurrence === 'none') return null
  if (!currentDueAt) return null

  const date = new Date(currentDueAt)
  let result = date

  for (let i = 0; i < offset; i++) {
    const next = nextLocalDate(result, recurrence, anchorDay)
    if (!next) return null
    result = next
  }

  return result.toISOString()
}

export default {
  isValidRecurrence,
  isValidRecurrenceDate,
  nextDueDateForTask,
  buildNextOccurrence,
  generateSeriesOccurrences,
  getFutureSeriesDate,
}
