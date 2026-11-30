import { useEffect, useMemo, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { usePreferences } from '../../hooks/usePreferences.js'

export function getTaskFormDefaults(task = null, defaultPriority = 'medium') {
  if (!task) {
    return {
      title: '',
      description: '',
      dueDate: '',
      dueTime: '',
      priority: defaultPriority,
      recurrence: 'none',
    }
  }

  return {
    title: task.title || '',
    description: task.description || '',
    dueDate: task.due_at ? toInputDate(task.due_at) : '',
    dueTime: task.due_at ? toInputTime(task.due_at) : '',
    priority: task.priority || defaultPriority,
    recurrence: task.recurrence || 'none',
  }
}

function toInputDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function toInputTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function buildTaskPayload(values) {
  const payload = {
    title: values.title.trim(),
    description: values.description.trim() || null,
    priority: values.priority || 'medium',
    recurrence: values.recurrence || 'none',
    due_at: null,
  }

  const hasDate = Boolean(values.dueDate)
  const hasTime = Boolean(values.dueTime)

  if (hasDate || hasTime) {
    const combinedDate = values.dueDate || toInputDate(new Date())
    const combinedTime = values.dueTime || '09:00'
    const date = new Date(`${combinedDate}T${combinedTime}`)

    if (!Number.isNaN(date.getTime())) {
      payload.due_at = date.toISOString()
    }
  }

  return payload
}

export function TaskForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Create task',
  mode = 'create',
  seriesMode = false,
}) {
  const { defaultPriority } = usePreferences()
  const resolvedDefaults = useMemo(
    () => initialValues || getTaskFormDefaults(null, defaultPriority),
    [initialValues, defaultPriority],
  )
  const [values, setValues] = useState(resolvedDefaults)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setValues(resolvedDefaults)
    setErrors({})
    setSubmitError('')
  }, [resolvedDefaults])

  const priorityOptions = useMemo(
    () => [
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Medium' },
      { value: 'high', label: 'High' },
    ],
    [],
  )

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({
      ...current,
      [name]: value,
    }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setSubmitError('')
  }

  function validateForm() {
    const nextErrors = {}
    const title = values.title.trim()

    if (!title) {
      nextErrors.title = 'Title is required.'
    } else if (title.length > 255) {
      nextErrors.title = 'Title must be 255 characters or fewer.'
    }

    if (values.dueTime && !values.dueDate) {
      nextErrors.dueTime = 'Choose a date to pair with the due time.'
    }

    if (values.recurrence !== 'none' && !values.dueDate) {
      nextErrors.recurrence = 'Choose a due date before setting a recurrence.'
    }

    return nextErrors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateForm()

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const payload = buildTaskPayload(values)
      if (!onSubmit) return
      await onSubmit(payload)
    } catch (error) {
      setSubmitError(error?.message || 'Unable to save the task right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="tm-card p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">Task workflow</p>
          <h3 className="mt-2 text-xl font-semibold text-foreground">{mode === 'edit' ? 'Edit task' : 'Create a task'}</h3>
          {mode === 'edit' && values.recurrence && values.recurrence !== 'none' && (
            <p className="mt-1 text-sm text-muted">
              {seriesMode ? 'Editing entire series' : 'Editing this occurrence only'}
            </p>
          )}
        </div>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <label className="tm-form-field">
          <span className="tm-form-label">Title</span>
          <input
            className={`tm-input ${errors.title ? 'tm-input-error' : ''}`}
            name="title"
            value={values.title}
            onChange={updateField}
            placeholder="Finish onboarding checklist"
            maxLength={255}
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title && (
            <p className="tm-form-error" role="alert">
              {errors.title}
            </p>
          )}
        </label>

        <label className="tm-form-field">
          <span className="tm-form-label">Description</span>
          <textarea
            className="tm-input tm-textarea"
            name="description"
            value={values.description}
            onChange={updateField}
            placeholder="Add any context, notes, or deliverables"
            rows={4}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="tm-form-field">
            <span className="tm-form-label">Due date</span>
            <input
              className="tm-input"
              type="date"
              name="dueDate"
              value={values.dueDate}
              onChange={updateField}
            />
          </label>

          <label className="tm-form-field">
            <span className="tm-form-label">Due time</span>
            <input
              className={`tm-input ${errors.dueTime ? 'tm-input-error' : ''}`}
              type="time"
              name="dueTime"
              value={values.dueTime}
              onChange={updateField}
              aria-invalid={Boolean(errors.dueTime)}
            />
            {errors.dueTime && (
              <p className="tm-form-error" role="alert">
                {errors.dueTime}
              </p>
            )}
          </label>
        </div>

        <label className="tm-form-field">
          <span className="tm-form-label">Repeat</span>
          <select
            className={`tm-select ${errors.recurrence ? 'tm-input-error' : ''}`}
            name="recurrence"
            value={values.recurrence}
            onChange={updateField}
            disabled={!values.dueDate}
            aria-invalid={Boolean(errors.recurrence)}
          >
            <option value="none">Does not repeat</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          {errors.recurrence && (
            <p className="tm-form-error" role="alert">
              {errors.recurrence}
            </p>
          )}
        </label>

        <label className="tm-form-field">
          <span className="tm-form-label">Priority</span>
          <select className="tm-select" name="priority" value={values.priority} onChange={updateField}>
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {submitError && (
          <p className="tm-form-message tm-form-message--error" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {submitError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </form>
    </section>
  )
}
