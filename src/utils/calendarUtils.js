function createLocalMonthStart(year, month) {
  return new Date(year, month, 1, 0, 0, 0, 0)
}

export const WEEKDAY_LABELS = {
  monday: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  sunday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
}

export function getWeekStartOffset(date, weekStartsOn = 'monday') {
  const day = date.getDay()
  if (weekStartsOn === 'sunday') {
    return day
  }
  return (day + 6) % 7
}

export function buildCalendarDates(visibleMonth, weekStartsOn = 'monday') {
  const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1)
  const start = new Date(firstDay)
  start.setDate(firstDay.getDate() - getWeekStartOffset(firstDay, weekStartsOn))

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return date
  })
}

export function getLocalMonthBoundaries(year, month) {
  const start = createLocalMonthStart(year, month)
  const next = createLocalMonthStart(year, month + 1)

  return {
    start,
    next,
    from: start.toISOString(),
    to: next.toISOString(),
  }
}

export function getCurrentLocalMonthBoundaries(date = new Date()) {
  return getLocalMonthBoundaries(date.getFullYear(), date.getMonth())
}

export function getLocalDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default {
  WEEKDAY_LABELS,
  getWeekStartOffset,
  buildCalendarDates,
  getLocalMonthBoundaries,
  getCurrentLocalMonthBoundaries,
  getLocalDateKey,
}
