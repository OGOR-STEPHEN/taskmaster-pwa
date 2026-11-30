import { createContext, useEffect, useMemo, useState } from 'react'

const PreferencesContext = createContext(null)
const weekStartKey = 'taskmaster:week-start'
const defaultPriorityKey = 'taskmaster:default-priority'

const VALID_WEEK_STARTS = ['monday', 'sunday']
const VALID_PRIORITIES = ['low', 'medium', 'high']

export function PreferencesProvider({ children }) {
  const [weekStart, setWeekStart] = useState(() => {
    const stored = window.localStorage.getItem(weekStartKey)
    if (stored && VALID_WEEK_STARTS.includes(stored)) return stored
    return 'monday'
  })

  const [defaultPriority, setDefaultPriority] = useState(() => {
    const stored = window.localStorage.getItem(defaultPriorityKey)
    if (stored && VALID_PRIORITIES.includes(stored)) return stored
    return 'medium'
  })

  useEffect(() => {
    window.localStorage.setItem(weekStartKey, weekStart)
  }, [weekStart])

  useEffect(() => {
    window.localStorage.setItem(defaultPriorityKey, defaultPriority)
  }, [defaultPriority])

  const value = useMemo(
    () => ({
      weekStart,
      setWeekStart,
      defaultPriority,
      setDefaultPriority,
    }),
    [weekStart, defaultPriority],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export { PreferencesContext }
