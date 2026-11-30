import { useCallback, useEffect, useState } from 'react'
import { completeTask, createTask, deleteTask, getTasks, restoreTask, updateTask, getSeriesTasks, deleteTaskSeries, updateTaskSeriesContent, regenerateSeriesOccurrences, stopTaskSeries } from '../services/taskService.js'

export function useTasks({ from = null, to = null } = {}) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshTasks = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const nextTasks = await getTasks({ from, to })
      setTasks(nextTasks)
    } catch (fetchError) {
      setError(fetchError?.message || 'Unable to load tasks.')
    } finally {
      setLoading(false)
    }
  }, [from, to])

  useEffect(() => {
    refreshTasks()
  }, [refreshTasks])

  const createTaskMutation = useCallback(
    async (payload) => {
      const createdTask = await createTask(payload)
      await refreshTasks()
      return createdTask
    },
    [refreshTasks],
  )

  const updateTaskMutation = useCallback(
    async (id, payload) => {
      const updatedTask = await updateTask(id, payload)
      await refreshTasks()
      return updatedTask
    },
    [refreshTasks],
  )

  const deleteTaskMutation = useCallback(
    async (id) => {
      const result = await deleteTask(id)
      await refreshTasks()
      return result
    },
    [refreshTasks],
  )

  const toggleTaskComplete = useCallback(
    async (task) => {
      const nextTask = task.status === 'completed'
        ? await restoreTask(task.id)
        : await completeTask(task.id)
      await refreshTasks()
      return nextTask
    },
    [refreshTasks],
  )

  const getSeriesTasksMutation = useCallback(
    async (seriesId) => {
      const seriesTasks = await getSeriesTasks(seriesId)
      return seriesTasks
    },
    [],
  )

  const deleteTaskSeriesMutation = useCallback(
    async (seriesId) => {
      const result = await deleteTaskSeries(seriesId)
      await refreshTasks()
      return result
    },
    [refreshTasks],
  )

  const updateTaskSeriesContentMutation = useCallback(
    async (seriesId, updates) => {
      const result = await updateTaskSeriesContent(seriesId, updates)
      await refreshTasks()
      return result
    },
    [refreshTasks],
  )

  const regenerateSeriesOccurrencesMutation = useCallback(
    async (seriesId, recurrenceConfig, fromDate, baseTask) => {
      const result = await regenerateSeriesOccurrences(seriesId, recurrenceConfig, fromDate, baseTask)
      await refreshTasks()
      return result
    },
    [refreshTasks],
  )

  const stopTaskSeriesMutation = useCallback(
    async (seriesId, currentTaskId) => {
      const result = await stopTaskSeries(seriesId, currentTaskId)
      await refreshTasks()
      return result
    },
    [refreshTasks],
  )

  return {
    tasks,
    loading,
    error,
    refreshTasks,
    createTask: createTaskMutation,
    updateTask: updateTaskMutation,
    deleteTask: deleteTaskMutation,
    toggleTaskComplete,
    getSeriesTasks: getSeriesTasksMutation,
    deleteTaskSeries: deleteTaskSeriesMutation,
    updateTaskSeriesContent: updateTaskSeriesContentMutation,
    regenerateSeriesOccurrences: regenerateSeriesOccurrencesMutation,
    stopTaskSeries: stopTaskSeriesMutation,
  }
}
