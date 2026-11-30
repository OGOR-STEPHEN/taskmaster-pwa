import { Plus } from 'lucide-react'
import { Button } from '../ui/Button.jsx'

export function DashboardHeader({ onAddTask, isOpen, onFilterChange, currentFilter }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Productivity</p>
        <h2 className="mt-2 tm-heading-2">Dashboard</h2>
      </div>

      <div className="flex items-center gap-2">
        {onFilterChange && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Priority:</span>
            <select
              value={currentFilter || 'all'}
              onChange={(e) => onFilterChange(e.target.value === 'all' ? null : e.target.value)}
              className="tm-select tm-select-sm"
              aria-label="Filter by priority"
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        )}
        <Button type="button" className="inline-flex items-center gap-2 self-start" onClick={onAddTask}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {isOpen ? 'Close task form' : 'Add task'}
        </Button>
      </div>
    </div>
  )
}
