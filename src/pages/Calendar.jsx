import { useMemo, useState } from 'react'
import { CalendarGrid } from '../components/calendar/CalendarGrid.jsx'
import { CalendarHeader } from '../components/calendar/CalendarHeader.jsx'
import { SelectedDateTasks } from '../components/calendar/SelectedDateTasks.jsx'
import { TaskForm, getTaskFormDefaults } from '../components/tasks/TaskForm.jsx'
import { SeriesManagementModal } from '../components/tasks/SeriesManagementModal.jsx'
import { SeriesEditScopeModal } from '../components/tasks/SeriesEditScopeModal.jsx'
import { SeriesEditConfirmation } from '../components/tasks/SeriesEditConfirmation.jsx'
import { useTasks } from '../hooks/useTasks.js'
import { usePreferences } from '../hooks/usePreferences.js'
import { getLocalDateKey, getLocalMonthBoundaries } from '../utils/calendarUtils.js'
import { sortTasksByDueDate } from '../utils/taskUtils.js'

function getInitialDate() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export default function Calendar() {
  const today = getInitialDate()
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState(today)
  const [editingTask, setEditingTask] = useState(null)
  const [seriesTask, setSeriesTask] = useState(null)
  const [seriesEditScopeTask, setSeriesEditScopeTask] = useState(null)
  const [seriesEditConfirmationTask, setSeriesEditConfirmationTask] = useState(null)
  const [seriesEditSeriesTasks, setSeriesEditSeriesTasks] = useState([])
  const [editingSeriesMode, setEditingSeriesMode] = useState(false)
  const [willRegenerate, setWillRegenerate] = useState(false)
  const { weekStart } = usePreferences()
  const boundaries = useMemo(
    () => getLocalMonthBoundaries(visibleMonth.getFullYear(), visibleMonth.getMonth()),
    [visibleMonth],
  )
  const { tasks, loading, error, updateTask, deleteTask, toggleTaskComplete, refreshTasks, getSeriesTasks, deleteTaskSeries, updateTaskSeriesContent, regenerateSeriesOccurrences } = useTasks({
    from: boundaries.from,
    to: boundaries.to,
  })

  const tasksByDate = useMemo(() => {
    return tasks.reduce((grouped, task) => {
      if (!task.due_at) return grouped
      const key = getLocalDateKey(new Date(task.due_at))
      grouped[key] = [...(grouped[key] || []), task].sort(sortTasksByDueDate)
      return grouped
    }, {})
  }, [tasks])

  const selectedTasks = tasksByDate[getLocalDateKey(selectedDate)] || []

  function changeMonth(offset) {
    const nextMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1)
    setVisibleMonth(nextMonth)
    setSelectedDate(nextMonth)
  }

  function selectMonth(year, month) {
    const nextMonth = new Date(year, month, 1)
    setVisibleMonth(nextMonth)
    setSelectedDate(nextMonth)
  }

  function selectDate(date) {
    const isVisibleMonth = date.getFullYear() === visibleMonth.getFullYear() && date.getMonth() === visibleMonth.getMonth()
    if (!isVisibleMonth) {
      setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1))
    }
    setSelectedDate(date)
  }

  function goToToday() {
    const nextToday = getInitialDate()
    setVisibleMonth(new Date(nextToday.getFullYear(), nextToday.getMonth(), 1))
    setSelectedDate(nextToday)
  }

  function handleManageSeries(task) {
    setSeriesTask(task)
  }

  function handleSeriesDeleted() {
    setSeriesTask(null)
    refreshTasks()
  }

  function handleEditSeriesScope(task) {
    setSeriesEditScopeTask(task)
  }

  function handleEditOccurrence(task) {
    setEditingTask(task)
    setEditingSeriesMode(false)
  }

  function handleEditSeries(task, seriesTasks) {
    setSeriesEditConfirmationTask(task)
    setSeriesEditSeriesTasks(seriesTasks)
    setEditingSeriesMode(true)
  }

  async function handleSeriesEditConfirmation() {
    if (!seriesEditConfirmationTask) return

    if (willRegenerate) {
      const currentTask = seriesEditConfirmationTask
      const recurrenceConfig = {
        recurrence: currentTask.recurrence,
        recurrence_anchor_day: currentTask.recurrence_anchor_day
      }
      await updateTask(currentTask.id, {
        recurrence: currentTask.recurrence,
        due_at: currentTask.due_at,
        recurrence_anchor_day: currentTask.recurrence_anchor_day
      })
      await regenerateSeriesOccurrences(currentTask.series_id, recurrenceConfig, currentTask.due_at, currentTask)
    } else {
      const contentUpdates = {
        title: seriesEditConfirmationTask.title,
        description: seriesEditConfirmationTask.description,
        priority: seriesEditConfirmationTask.priority
      }
      await updateTaskSeriesContent(seriesEditConfirmationTask.series_id, contentUpdates)
      await updateTask(seriesEditConfirmationTask.id, contentUpdates)
    }
    setSeriesEditConfirmationTask(null)
    setSeriesEditSeriesTasks([])
    setWillRegenerate(false)
  }

  async function handleEditTask(payload) {
    if (!editingTask) return

    if (editingSeriesMode) {
      const currentTask = editingTask
      const isRecurrenceChange = payload.recurrence !== currentTask.recurrence
      const isDueDateChange = payload.due_at !== currentTask.due_at

      if (isRecurrenceChange || isDueDateChange) {
        setWillRegenerate(true)
        setSeriesEditConfirmationTask({ ...currentTask, ...payload })
        setEditingTask(null)
        return
      }

      const contentUpdates = {
        title: payload.title,
        description: payload.description,
        priority: payload.priority
      }
      await updateTaskSeriesContent(currentTask.series_id, contentUpdates)
      await updateTask(currentTask.id, payload)
    } else {
      await updateTask(editingTask.id, payload)
    }

    setEditingTask(null)
    setEditingSeriesMode(false)
  }

  return (
    <div className="space-y-6">
      <CalendarHeader
        visibleMonth={visibleMonth}
        onPreviousMonth={() => changeMonth(-1)}
        onNextMonth={() => changeMonth(1)}
        onToday={goToToday}
        onSelectMonth={selectMonth}
      />

      {editingTask && (
        <TaskForm
          initialValues={getTaskFormDefaults(editingTask)}
          onSubmit={handleEditTask}
          onCancel={() => {
            setEditingTask(null)
            setEditingSeriesMode(false)
          }}
          submitLabel="Save changes"
          mode="edit"
          seriesMode={editingSeriesMode}
        />
      )}

      {loading && <div className="tm-card p-5 text-center text-muted">Loading calendar...</div>}
      {error && !loading && (
        <div className="tm-card p-5">
          <SelectedDateTasks
            date={selectedDate}
            tasks={[]}
            loading={false}
            error={error}
            onRetry={refreshTasks}
            onToggleComplete={toggleTaskComplete}
            onEdit={setEditingTask}
            onDelete={deleteTask}
            onManageSeries={handleManageSeries}
            onEditSeriesScope={handleEditSeriesScope}
          />
        </div>
      )}
      {!loading && !error && (
        <>
          <section className="tm-card p-3 sm:p-4">
            <CalendarGrid
              visibleMonth={visibleMonth}
              tasksByDate={tasksByDate}
              selectedDate={selectedDate}
              today={today}
              onSelectDate={selectDate}
              weekStartsOn={weekStart}
            />
          </section>
          <SelectedDateTasks
            date={selectedDate}
            tasks={selectedTasks}
            loading={false}
            error=""
            onRetry={refreshTasks}
            onToggleComplete={toggleTaskComplete}
            onEdit={(task) => setEditingTask(task)}
            onDelete={deleteTask}
            onManageSeries={handleManageSeries}
            onEditSeriesScope={handleEditSeriesScope}
          />
        </>
      )}

      <SeriesManagementModal
        open={!!seriesTask}
        onClose={() => setSeriesTask(null)}
        task={seriesTask}
        onSeriesDeleted={handleSeriesDeleted}
        getSeriesTasks={getSeriesTasks}
        deleteTaskSeries={deleteTaskSeries}
      />

      <SeriesEditScopeModal
        open={!!seriesEditScopeTask}
        onClose={() => setSeriesEditScopeTask(null)}
        task={seriesEditScopeTask}
        onEditOccurrence={handleEditOccurrence}
        onEditSeries={handleEditSeries}
        getSeriesTasks={getSeriesTasks}
      />

      <SeriesEditConfirmation
        open={!!seriesEditConfirmationTask}
        task={seriesEditConfirmationTask}
        activeCount={seriesEditSeriesTasks.filter(t => t.status === 'active').length}
        willRegenerate={willRegenerate}
        onCancel={() => {
          setSeriesEditConfirmationTask(null)
          setSeriesEditSeriesTasks([])
          setWillRegenerate(false)
        }}
        onConfirm={handleSeriesEditConfirmation}
      />
    </div>
  )
}
