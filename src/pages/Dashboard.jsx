import { useMemo, useState } from 'react'
import { DashboardHeader } from '../components/dashboard/DashboardHeader.jsx'
import { TodayProgress } from '../components/dashboard/TodayProgress.jsx'
import { TaskSection } from '../components/dashboard/TaskSection.jsx'
import { CompletedSection } from '../components/dashboard/CompletedSection.jsx'
import { TaskForm, getTaskFormDefaults } from '../components/tasks/TaskForm.jsx'
import { SeriesManagementModal } from '../components/tasks/SeriesManagementModal.jsx'
import { SeriesEditScopeModal } from '../components/tasks/SeriesEditScopeModal.jsx'
import { SeriesEditConfirmation } from '../components/tasks/SeriesEditConfirmation.jsx'
import { useTasks } from '../hooks/useTasks.js'
import {
  getTodaySummary,
  isTaskDueToday,
  isTaskOverdue,
  isTaskUpcoming,
  hasNoDate,
  sortCompletedTasks,
  sortTasksByCreatedAtDesc,
  sortTasksByDueDate,
} from '../utils/taskUtils.js'

export default function Dashboard() {
  const { tasks, loading, error, createTask, updateTask, deleteTask, toggleTaskComplete, refreshTasks, getSeriesTasks, deleteTaskSeries, updateTaskSeriesContent, regenerateSeriesOccurrences } = useTasks()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [priorityFilter, setPriorityFilter] = useState(null)
  const [seriesTask, setSeriesTask] = useState(null)
  const [seriesEditScopeTask, setSeriesEditScopeTask] = useState(null)
  const [seriesEditConfirmationTask, setSeriesEditConfirmationTask] = useState(null)
  const [seriesEditSeriesTasks, setSeriesEditSeriesTasks] = useState([])
  const [editingSeriesMode, setEditingSeriesMode] = useState(false)
  const [willRegenerate, setWillRegenerate] = useState(false)

  const activeTasks = useMemo(() => tasks.filter((task) => task.status !== 'completed'), [tasks])
  const completedTasks = useMemo(
    () => tasks.filter((task) => task.status === 'completed').sort(sortCompletedTasks),
    [tasks],
  )

  const filterByPriority = useMemo(() => {
    return (task) => !priorityFilter || task.priority === priorityFilter
  }, [priorityFilter])

  const overdueTasks = useMemo(
    () => activeTasks.filter(isTaskOverdue).filter(filterByPriority).sort(sortTasksByDueDate),
    [activeTasks, filterByPriority],
  )

  const todayTasks = useMemo(
    () => activeTasks.filter(isTaskDueToday).filter(filterByPriority).sort(sortTasksByDueDate),
    [activeTasks, filterByPriority],
  )

  const upcomingTasks = useMemo(
    () => activeTasks.filter(isTaskUpcoming).filter(filterByPriority).sort(sortTasksByDueDate),
    [activeTasks, filterByPriority],
  )

  const noDateTasks = useMemo(
    () => activeTasks.filter(hasNoDate).filter(filterByPriority).sort(sortTasksByCreatedAtDesc),
    [activeTasks, filterByPriority],
  )

  const todaySummary = useMemo(() => getTodaySummary(tasks), [tasks])

  const todayProgress = {
    totalToday: todaySummary.total,
    completedToday: todaySummary.completed,
    remainingToday: todaySummary.remaining,
  }

  async function handleCreateTask(payload) {
    await createTask(payload)
    setShowCreateForm(false)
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
      <DashboardHeader 
        onAddTask={() => setShowCreateForm((current) => !current)} 
        isOpen={showCreateForm}
        onFilterChange={setPriorityFilter}
        currentFilter={priorityFilter}
      />

      {showCreateForm && (
        <TaskForm
          onSubmit={handleCreateTask}
          submitLabel="Create task"
        />
      )}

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

      <TodayProgress
        totalToday={todayProgress.totalToday}
        completedToday={todayProgress.completedToday}
        remainingToday={todayProgress.remainingToday}
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <TaskSection
          title="Overdue"
          count={overdueTasks.length}
          tasks={overdueTasks}
          loading={loading}
          error={error}
          emptyTitle="No overdue tasks"
          emptyMessage="Everything is on track right now."
          onRetry={refreshTasks}
          onToggleComplete={toggleTaskComplete}
          onEdit={(task) => setEditingTask(task)}
          onDelete={deleteTask}
          onManageSeries={handleManageSeries}
          onEditSeriesScope={handleEditSeriesScope}
          onCreateTask={() => setShowCreateForm(true)}
        />

        <TaskSection
          title="Today"
          count={todayTasks.length}
          tasks={todayTasks}
          loading={loading}
          error={error}
          emptyTitle="Nothing scheduled for today"
          emptyMessage="Your day is clear."
          onRetry={refreshTasks}
          onToggleComplete={toggleTaskComplete}
          onEdit={(task) => setEditingTask(task)}
          onDelete={deleteTask}
          onManageSeries={handleManageSeries}
          onEditSeriesScope={handleEditSeriesScope}
          onCreateTask={() => setShowCreateForm(true)}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <TaskSection
          title="Upcoming"
          count={upcomingTasks.length}
          tasks={upcomingTasks}
          loading={loading}
          error={error}
          emptyTitle="No upcoming tasks"
          emptyMessage="Nothing on the horizon yet."
          onRetry={refreshTasks}
          onToggleComplete={toggleTaskComplete}
          onEdit={(task) => setEditingTask(task)}
          onDelete={deleteTask}
          onManageSeries={handleManageSeries}
          onEditSeriesScope={handleEditSeriesScope}
          onCreateTask={() => setShowCreateForm(true)}
        />

        <TaskSection
          title="No date"
          count={noDateTasks.length}
          tasks={noDateTasks}
          loading={loading}
          error={error}
          emptyTitle="No unscheduled tasks"
          emptyMessage="Everything has a due date or time."
          onRetry={refreshTasks}
          onToggleComplete={toggleTaskComplete}
          onEdit={(task) => setEditingTask(task)}
          onDelete={deleteTask}
          onManageSeries={handleManageSeries}
          onEditSeriesScope={handleEditSeriesScope}
          onCreateTask={() => setShowCreateForm(true)}
        />
      </div>

      <CompletedSection
        tasks={completedTasks}
        loading={loading}
        error={error}
        onRetry={refreshTasks}
        onToggleComplete={toggleTaskComplete}
        onEdit={(task) => setEditingTask(task)}
        onDelete={deleteTask}
        onManageSeries={handleManageSeries}
        onEditSeriesScope={handleEditSeriesScope}
      />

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
