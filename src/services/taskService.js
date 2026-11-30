import { supabase } from '../lib/supabase'
import { buildNextOccurrence, generateSeriesOccurrences, isValidRecurrence } from '../utils/recurrenceUtils.js'

function createSeriesId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  throw new Error('This browser cannot create recurring task series.')
}

function getLocalDayOfMonth(value) {
  return new Date(value).getDate()
}

export async function createTask(task) {
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) throw userError
  const userId = userData?.user?.id
  const recurrence = task.recurrence || 'none'

  if (!isValidRecurrence(recurrence)) throw new Error('Invalid recurrence option.')
  if (recurrence !== 'none' && !task.due_at) throw new Error('Recurring tasks require a due date and time.')

  const taskToInsert = {
    ...task,
    recurrence,
    series_id: recurrence === 'none' ? null : (task.series_id || createSeriesId()),
    recurrence_anchor_day: recurrence === 'none' ? null : (task.recurrence_anchor_day || getLocalDayOfMonth(task.due_at)),
    user_id: userId,
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert([taskToInsert])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function getTasks(opts = {}) {
  const { filter = null, from = null, to = null } = opts
  let query = supabase.from('tasks').select('*')
  if (filter) query = query.match(filter)
  if (from) query = query.gte('due_at', from)
  if (to) query = query.lt('due_at', to)
  const { data, error } = await query.order('due_at', { ascending: true })
  if (error) throw error
  return data
}

export async function getTask(id) {
  const { data, error } = await supabase.from('tasks').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function updateTask(id, changes) {
  const taskChanges = { ...changes }

  if (Object.prototype.hasOwnProperty.call(taskChanges, 'recurrence')) {
    if (!isValidRecurrence(taskChanges.recurrence)) throw new Error('Invalid recurrence option.')
    if (taskChanges.recurrence === 'none') {
      taskChanges.series_id = null
      taskChanges.recurrence_anchor_day = null
    } else if (!taskChanges.due_at) {
      throw new Error('Recurring tasks require a due date and time.')
    } else if (!taskChanges.series_id) {
      const currentTask = await getTask(id)
      taskChanges.series_id = currentTask.series_id || createSeriesId()
      taskChanges.recurrence_anchor_day = currentTask.recurrence_anchor_day || getLocalDayOfMonth(taskChanges.due_at)
    } else if (!taskChanges.recurrence_anchor_day) {
      taskChanges.recurrence_anchor_day = getLocalDayOfMonth(taskChanges.due_at)
    }
  }

  const { data, error } = await supabase.from('tasks').update(taskChanges).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteTask(id) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
  return true
}

export async function getSeriesTasks(seriesId) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('series_id', seriesId)
    .order('due_at', { ascending: true })
  if (error) throw error
  return data
}

export async function deleteTaskSeries(seriesId) {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('series_id', seriesId)
    .eq('status', 'active')
  if (error) throw error
  return true
}

export async function updateTaskSeriesContent(seriesId, updates) {
  const taskChanges = { ...updates }
  delete taskChanges.id
  delete taskChanges.series_id
  delete taskChanges.status
  delete taskChanges.completed_at
  delete taskChanges.created_at
  delete taskChanges.updated_at
  delete taskChanges.user_id

  if (Object.keys(taskChanges).length === 0) return []

  const { data, error } = await supabase
    .from('tasks')
    .update(taskChanges)
    .eq('series_id', seriesId)
    .eq('status', 'active')
    .select()

  if (error) throw error
  return data || []
}

export async function regenerateSeriesOccurrences(seriesId, recurrenceConfig, fromDate, baseTask) {
  const { error: deleteError } = await supabase
    .from('tasks')
    .delete()
    .eq('series_id', seriesId)
    .eq('status', 'active')
    .gte('due_at', fromDate)

  if (deleteError) throw deleteError

  if (!baseTask) return []

  const { recurrence } = recurrenceConfig
  const newOccurrences = generateSeriesOccurrences(baseTask, recurrence, 12, fromDate)

  if (newOccurrences.length === 0) return []

  const { data, error } = await supabase
    .from('tasks')
    .insert(newOccurrences)
    .select()

  if (error) throw error
  return data || []
}

export async function stopTaskSeries(seriesId, currentTaskId) {
  const { error: deleteError } = await supabase
    .from('tasks')
    .delete()
    .eq('series_id', seriesId)
    .eq('status', 'active')
    .neq('id', currentTaskId)

  if (deleteError) throw deleteError

  const { data, error } = await supabase
    .from('tasks')
    .update({ recurrence: 'none', series_id: null, recurrence_anchor_day: null })
    .eq('id', currentTaskId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function completeTask(id) {
  const currentTask = await getTask(id)
  if (currentTask.status === 'completed') return currentTask
  if (currentTask.status !== 'active') throw new Error('Only active tasks can be completed.')

  const completed_at = new Date().toISOString()
  const { data, error } = await supabase
    .from('tasks')
    .update({ status: 'completed', completed_at })
    .eq('id', id)
    .eq('status', 'active')
    .select()

  if (error) throw error

  if (!data?.length) {
    return getTask(id)
  }

  const completedTask = data[0]
  if (completedTask.recurrence === 'none') return completedTask

  try {
    await createNextRecurringOccurrence(completedTask)
  } catch (recurrenceError) {
    await supabase
      .from('tasks')
      .update({ status: 'active', completed_at: null })
      .eq('id', id)
      .eq('status', 'completed')
      .eq('completed_at', completed_at)
    throw recurrenceError
  }

  return completedTask
}

export async function restoreTask(id) {
  const { data, error } = await supabase.from('tasks').update({ status: 'active', completed_at: null }).eq('id', id).select()
  if (error) throw error
  return data[0]
}

export async function createNextRecurringOccurrence(task) {
  const nextOccurrence = buildNextOccurrence(task)
  if (!nextOccurrence) return null

  const { data: existingOccurrence, error: existingError } = await supabase
    .from('tasks')
    .select('*')
    .eq('series_id', nextOccurrence.series_id)
    .eq('due_at', nextOccurrence.due_at)
    .maybeSingle()

  if (existingError) throw existingError
  if (existingOccurrence) return existingOccurrence

  const { data, error } = await supabase
    .from('tasks')
    .insert([nextOccurrence])
    .select()
    .single()

  if (error?.code === '23505') {
    const { data: concurrentOccurrence, error: concurrentError } = await supabase
      .from('tasks')
      .select('*')
      .eq('series_id', nextOccurrence.series_id)
      .eq('due_at', nextOccurrence.due_at)
      .single()

    if (concurrentError) throw concurrentError
    return concurrentOccurrence
  }

  if (error) throw error
  return data
}

export default {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  completeTask,
  restoreTask,
  createNextRecurringOccurrence,
  getSeriesTasks,
  deleteTaskSeries,
  updateTaskSeriesContent,
  regenerateSeriesOccurrences,
  stopTaskSeries
}
