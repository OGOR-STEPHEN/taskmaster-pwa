import { CalendarTaskIndicator } from './CalendarTaskIndicator.jsx'

export function CalendarDayCell({ date, tasks, isCurrentMonth, isToday, isSelected, onSelect }) {
  const label = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date)

  return (
    <button
      type="button"
      className={`tm-calendar-day ${isCurrentMonth ? '' : 'tm-calendar-day--outside'} ${isToday ? 'tm-calendar-day--today' : ''} ${isSelected ? 'tm-calendar-day--selected' : ''}`}
      onClick={() => onSelect(date)}
      aria-label={`${label}${tasks.length ? `, ${tasks.length} task${tasks.length === 1 ? '' : 's'}` : ''}`}
      aria-pressed={isSelected}
    >
      <span className="tm-calendar-day__number">{date.getDate()}</span>
      <span className="tm-calendar-day__tasks">
        {tasks.slice(0, 3).map((task) => (
          <CalendarTaskIndicator key={task.id} task={task} />
        ))}
        {tasks.length > 3 && <span className="tm-calendar-day__more">+{tasks.length - 3} more</span>}
      </span>
    </button>
  )
}
