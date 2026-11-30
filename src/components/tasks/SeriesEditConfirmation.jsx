import { useState } from 'react'
import { AlertTriangle, CheckCircle } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { Modal } from '../ui/Modal.jsx'

export function SeriesEditConfirmation({ open, task, activeCount, willRegenerate, onCancel, onConfirm }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleConfirm() {
    setIsSubmitting(true)
    setError('')

    try {
      await onConfirm?.()
    } catch (confirmError) {
      setError(confirmError?.message || 'Unable to save changes.')
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Confirm series edit"
      onClose={onCancel}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Save changes'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-700" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">This will affect multiple tasks</p>
              <p className="mt-1 text-sm">
                You are editing the entire recurring series for "{task?.title || 'this task'}".
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm">
            <span className="font-medium">Active occurrences to update:</span> {activeCount}
          </p>
          <p className="text-sm text-muted flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-brand-success" aria-hidden="true" />
            Completed historical occurrences will be preserved unchanged.
          </p>
        </div>

        {willRegenerate && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-700">
            <p className="text-sm font-medium">Future occurrences will be regenerated</p>
            <p className="mt-1 text-sm">
              The recurrence pattern or due date is changing, so future occurrences will be deleted and regenerated based on the new settings.
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
            <p className="font-semibold">Unable to save changes</p>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        )}
      </div>
    </Modal>
  )
}
