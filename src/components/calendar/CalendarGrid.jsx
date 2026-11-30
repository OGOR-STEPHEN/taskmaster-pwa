import { CalendarDayCell } from './CalendarDayCell.jsx'
import { buildCalendarDates, getLocalDateKey, WEEKDAY_LABELS } from '../../utils/calendarUtils.js'

export function CalendarGrid({
  visibleMonth,
  tasksByDate,
  selectedDate,
  today,
  onSelectDate,
  weekStartsOn = 'monday',
}) {
  const dates = buildCalendarDates(visibleMonth, weekStartsOn)
  const weekdays = WEEKDAY_LABELS[weekStartsOn] || WEEKDAY_LABELS.monday
  const selectedKey = getLocalDateKey(selectedDate)
  const todayKey = getLocalDateKey(today)

  return (
    <div className="tm-calendar-grid" role="grid" aria-label="Monthly calendar">
      {weekdays.map((weekday) => (
        <div key={weekday} className="tm-calendar-weekday" role="columnheader">
          {weekday}
        </div>
      ))}
      {dates.map((date) => {
        const key = getLocalDateKey(date)
        return (
          <CalendarDayCell
            key={key}
            date={date}
            tasks={tasksByDate[key] || []}
            isCurrentMonth={date.getMonth() === visibleMonth.getMonth() && date.getFullYear() === visibleMonth.getFullYear()}
            isToday={key === todayKey}
            isSelected={key === selectedKey}
            onSelect={onSelectDate}
          />
        )
      })}
    </div>
  )
}
