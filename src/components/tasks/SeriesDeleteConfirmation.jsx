import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { Modal } from '../ui/Modal.jsx'

export function SeriesDeleteConfirmation({ open, task, activeCount, onCancel, onConfirm, deleteTaskSeries }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')

  async function handleConfirm() {
    if (!task?.series_id || !deleteTaskSeries) return

    setIsDeleting(true)
    setError('')

    try {
      await deleteTaskSeries(task.series_id)
      onConfirm?.()
    } catch (deleteError) {
      setError(deleteError?.message || 'Unable to delete series.')
      setIsDeleting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Delete recurring series"
      onClose={onCancel}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            className="tm-task-action-delete"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete series'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">This action cannot be undone</p>
              <p className="mt-1 text-sm">
                Deleting this series will remove all active occurrences of the recurring task "{task?.title || 'this task'}".
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm">
            <span className="font-medium">Active occurrences to delete:</span> {activeCount}
          </p>
          <p className="text-sm text-muted">
            Completed historical occurrences will be preserved.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
            <p className="font-semibold">Unable to delete series</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        )}
      </div>
    </Modal>
  )
}