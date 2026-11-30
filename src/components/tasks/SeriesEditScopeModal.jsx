import { useState } from 'react'
import { Edit3, List } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { Modal } from '../ui/Modal.jsx'

export function SeriesEditScopeModal({ open, onClose, task, onEditOccurrence, onEditSeries, getSeriesTasks }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [seriesTasks, setSeriesTasks] = useState([])

  if (!task || !task.series_id) return null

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

  if (open && !loading && !error && seriesTasks.length === 0) {
    loadSeriesTasks()
  }

  const activeTasks = seriesTasks.filter((t) => t.status === 'active')
  const completedTasks = seriesTasks.filter((t) => t.status === 'completed')

  function handleEditOccurrence() {
    onEditOccurrence?.(task)
    onClose()
  }

  function handleEditSeries() {
    onEditSeries?.(task, seriesTasks)
    onClose()
  }

  return (
    <Modal
      open={open}
      title="Edit recurring task"
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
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
          <p className="font-semibold">Unable to load series</p>
          <p className="mt-1 text-sm">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-4">
          <div className="tm-card p-4">
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted mb-3">Task details</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Task</span>
                <span className="text-sm font-medium">{task.title}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Total occurrences</span>
                <span className="text-sm font-medium">{seriesTasks.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Active</span>
                <span className="text-sm font-medium">{activeTasks.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Completed</span>
                <span className="text-sm font-medium">{completedTasks.length}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Choose edit scope</h4>

            <button
              type="button"
              onClick={handleEditOccurrence}
              className="w-full flex items-start gap-3 p-4 rounded-lg border border-border bg-surface-subtle/60 hover:bg-surface-subtle transition-colors text-left"
            >
              <div className="mt-0.5">
                <Edit3 className="h-5 w-5 text-muted" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Edit this occurrence only</p>
                <p className="mt-1 text-sm text-muted">
                  Changes will only apply to this specific task. Other occurrences in the series will remain unchanged.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleEditSeries}
              className="w-full flex items-start gap-3 p-4 rounded-lg border border-border bg-surface-subtle/60 hover:bg-surface-subtle transition-colors text-left"
            >
              <div className="mt-0.5">
                <List className="h-5 w-5 text-muted" aria-hidden="true" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Edit entire series</p>
                <p className="mt-1 text-sm text-muted">
                  Changes will apply to this occurrence and all future active occurrences. Completed historical occurrences will be preserved.
                </p>
              </div>
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
