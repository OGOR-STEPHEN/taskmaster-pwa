import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../ui/Button.jsx'

const MONTHS = Array.from({ length: 12 }, (_, month) => new Intl.DateTimeFormat(undefined, { month: 'long' }).format(new Date(2020, month, 1)))

export function CalendarHeader({ visibleMonth, onPreviousMonth, onNextMonth, onToday, onSelectMonth }) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [editedYear, setEditedYear] = useState(null)
  const pickerYear = editedYear ?? visibleMonth.getFullYear()
  const label = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(visibleMonth)

  function selectMonth(month) {
    onSelectMonth(pickerYear, month)
    setPickerOpen(false)
    setEditedYear(null)
  }

  function applyYear() {
    const year = Number(pickerYear)
    if (!Number.isInteger(year)) return
    onSelectMonth(year, visibleMonth.getMonth())
    setPickerOpen(false)
    setEditedYear(null)
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Schedule</p>
        <div className="relative mt-2">
          <button
            type="button"
            className="tm-calendar-title inline-flex items-center rounded-xl text-left text-xl font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            onClick={() => setPickerOpen((current) => !current)}
            aria-expanded={pickerOpen}
            aria-haspopup="dialog"
          >
            {label}
          </button>

          {pickerOpen && (
            <div className="tm-calendar-picker" role="dialog" aria-label="Choose calendar month and year">
              <div className="flex items-end gap-3">
                <label className="tm-form-field flex-1">
                  <span className="tm-form-label">Year</span>
                  <input
                    className="tm-input"
                    type="number"
                    value={pickerYear}
                    onChange={(event) => setEditedYear(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') applyYear()
                    }}
                    aria-label="Calendar year"
                  />
                </label>
                <Button type="button" variant="secondary" size="sm" onClick={applyYear}>
                  Go
                </Button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {MONTHS.map((month, index) => (
                  <button
                    key={month}
                    type="button"
                    className={`tm-calendar-picker-month ${index === visibleMonth.getMonth() && Number(pickerYear) === visibleMonth.getFullYear() ? 'tm-calendar-picker-month--selected' : ''}`}
                    onClick={() => selectMonth(index)}
                  >
                    {month}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onToday}>
          Today
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onPreviousMonth} aria-label="Previous month">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onNextMonth} aria-label="Next month">
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
