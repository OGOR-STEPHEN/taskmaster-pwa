function toDate(value) {
  if (!value) return null
  return new Date(value)
}

function endOfLocalDay(date) {
  const next = new Date(date)
  next.setHours(23, 59, 59, 999)
  return next
}

function isSameLocalDay(left, right) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

export function isDueOnLocalDate(task, date = new Date()) {
  if (!task || !task.due_at) return false
  const due = toDate(task.due_at)
  return Boolean(due) && isSameLocalDay(due, date)
}

export function hasNoDate(task) {
  return !task?.due_at
}

export function isTaskOverdue(task) {
  if (!task || !task.due_at || task.status === 'completed') return false
  const due = toDate(task.due_at)
  if (!due) return false
  return due.getTime() < Date.now()
}

export function isTaskDueToday(task) {
  if (!task || !task.due_at || task.status === 'completed') return false
  return isDueOnLocalDate(task, new Date()) && !isTaskOverdue(task)
}

export function isTaskUpcoming(task) {
  if (!task || !task.due_at || task.status === 'completed') return false
  const due = toDate(task.due_at)
  const now = new Date()
  if (!due) return false
  if (isTaskOverdue(task) || isTaskDueToday(task)) return false
  const todayEnd = endOfLocalDay(now)
  return due.getTime() > todayEnd.getTime()
}

export function sortTasksByDueDate(a, b) {
  if (!a?.due_at && !b?.due_at) return 0
  if (!a?.due_at) return 1
  if (!b?.due_at) return -1

  return new Date(a.due_at).getTime() - new Date(b.due_at).getTime()
}

export function sortTasksByCreatedAtDesc(a, b) {
  return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
}

export function sortCompletedTasks(a, b) {
  const left = new Date(a.completed_at || a.updated_at || a.created_at).getTime()
  const right = new Date(b.completed_at || b.updated_at || b.created_at).getTime()
  return right - left
}

export function getTodaySummary(tasks = []) {
  const today = tasks.filter((task) => task && task.due_at && isDueOnLocalDate(task, new Date()))
  const total = today.length
  const completed = today.filter((task) => task.status === 'completed').length
  const remaining = tasks.filter((task) => task && task.status !== 'completed' && task.due_at && isDueOnLocalDate(task, new Date())).length

  return {
    total,
    completed,
    remaining: Math.max(remaining, 0),
    progress: total > 0 ? Math.min(Math.max((completed / total) * 100, 0), 100) : 0,
  }
}

export default {
  hasNoDate,
  isDueOnLocalDate,
  isTaskOverdue,
  isTaskDueToday,
  isTaskUpcoming,
  sortTasksByDueDate,
  sortTasksByCreatedAtDesc,
  sortCompletedTasks,
  getTodaySummary,
}
