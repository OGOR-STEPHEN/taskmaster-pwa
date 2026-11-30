import { useState } from 'react'
import { AlertTriangle, CalendarDays, CheckCircle, Clock, Trash2 } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { Modal } from '../ui/Modal.jsx'
import { SeriesDeleteConfirmation } from './SeriesDeleteConfirmation.jsx'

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

export function SeriesManagementModal({ open, onClose, task, onSeriesDeleted, getSeriesTasks, deleteTaskSeries }) {
  const [seriesTasks, setSeriesTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false)

  if (!task || !task.series_id) return null

  const completedTasks = seriesTasks.filter((t) => t.status === 'completed')
  const activeTasks = seriesTasks.filter((t) => t.status === 'active')

  async function loadSeriesTasks() {
    if (!task.series_id || !getSeriesTasks) return

    setLoading(true)
    setError('')

    try {
      const tasks = await getSeriesTasks(task.series_id)
      setSeriesTasks(tasks)
    } catch (fetchError) {
      setError(fetchError?.message || 'Unable to load series tasks.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSeriesDeleted() {
    setShowDeleteConfirmation(false)
    onSeriesDeleted?.()
    onClose()
  }

  if (open && !loading && !error && seriesTasks.length === 0) {
    loadSeriesTasks()
  }

  return (
    <>
      <Modal
        open={open && !showDeleteConfirmation}
        title="Manage recurring series"
        onClose={onClose}
        footer={
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="tm-task-action-delete"
              onClick={() => setShowDeleteConfirmation(true)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete series
            </Button>
          </div>
        }
      >
        {loading && (
          <div className="flex items-center justify-center py-8 text-muted">
            <span>Loading series information...</span>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Unable to load series</p>
                <p className="mt-1 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && seriesTasks.length > 0 && (
          <div className="space-y-6">
            <div className="tm-card p-4">
              <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted mb-3">Series details</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Task</span>
                  <span className="text-sm font-medium">{task.title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Pattern</span>
                  <span className="text-sm font-medium">{recurrenceCopy[task.recurrence] || 'Unknown'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Total occurrences</span>
                  <span className="text-sm font-medium">{seriesTasks.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Completed</span>
                  <span className="text-sm font-medium">{completedTasks.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Active</span>
                  <span className="text-sm font-medium">{activeTasks.length}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted mb-3">Series history</h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {seriesTasks.map((seriesTask) => (
                  <div
                    key={seriesTask.id}
                    className="tm-series-history-item flex items-center justify-between p-3 rounded-lg border border-border bg-surface-subtle/60"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {seriesTask.status === 'completed' ? (
                        <CheckCircle className="h-4 w-4 text-brand-success shrink-0" aria-hidden="true" />
                      ) : (
                        <Clock className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{seriesTask.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {seriesTask.due_at && (
                            <>
                              <span className="text-xs text-muted flex items-center gap-1">
                                <CalendarDays className="h-3 w-3" aria-hidden="true" />
                                {formatDueDate(seriesTask.due_at)}
                              </span>
                              {formatDueTime(seriesTask.due_at) && (
                                <span className="text-xs text-muted">{formatDueTime(seriesTask.due_at)}</span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-muted">
                      {seriesTask.status === 'completed' ? 'Completed' : 'Active'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {showDeleteConfirmation && (
        <SeriesDeleteConfirmation
          open={true}
          task={task}
          activeCount={activeTasks.length}
          onCancel={() => setShowDeleteConfirmation(false)}
          onConfirm={handleSeriesDeleted}
          deleteTaskSeries={deleteTaskSeries}
        />
      )}
    </>
  )
}