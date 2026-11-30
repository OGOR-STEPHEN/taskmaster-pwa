/* global expect, test */

import { buildNextOccurrence, nextDueDateForTask } from './recurrenceUtils.js'

function localDate(year, monthIndex, day, hour = 9, minute = 0) {
  return new Date(year, monthIndex, day, hour, minute)
}

function dueAt(date) {
  return date.toISOString()
}

function localParts(value) {
  const date = new Date(value)
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
    hour: date.getHours(),
    minute: date.getMinutes(),
  }
}

test('advances daily recurrence by one local calendar day', () => {
  const due = localDate(2025, 5, 14, 9, 30)
  const expected = new Date(due)
  expected.setDate(expected.getDate() + 1)

  expect(nextDueDateForTask({
    due_at: dueAt(due),
    recurrence: 'daily',
  })).toBe(dueAt(expected))
})

test('advances weekly recurrence by seven local calendar days', () => {
  const due = localDate(2025, 5, 14, 9, 30)
  const expected = new Date(due)
  expected.setDate(expected.getDate() + 7)

  expect(nextDueDateForTask({
    due_at: dueAt(due),
    recurrence: 'weekly',
  })).toBe(dueAt(expected))
})

test('keeps the monthly anchor when a month is shorter', () => {
  const january = dueAt(localDate(2023, 0, 31))
  const february = nextDueDateForTask({
    due_at: january,
    recurrence: 'monthly',
    recurrence_anchor_day: 31,
  })
  const march = nextDueDateForTask({
    due_at: february,
    recurrence: 'monthly',
    recurrence_anchor_day: 31,
  })

  expect(localParts(february)).toMatchObject({ year: 2023, month: 1, day: 28 })
  expect(localParts(march)).toMatchObject({ year: 2023, month: 2, day: 31 })
})

test('uses February 29 in a leap year and returns to the 31st in March', () => {
  const january = dueAt(localDate(2024, 0, 31))
  const february = nextDueDateForTask({
    due_at: january,
    recurrence: 'monthly',
    recurrence_anchor_day: 31,
  })
  const march = nextDueDateForTask({
    due_at: february,
    recurrence: 'monthly',
    recurrence_anchor_day: 31,
  })

  expect(localParts(february)).toMatchObject({ year: 2024, month: 1, day: 29 })
  expect(localParts(march)).toMatchObject({ year: 2024, month: 2, day: 31 })
})

test('characterizes timezone-free legacy occurrences without inventing timezone metadata', () => {
  const due = dueAt(localDate(2025, 5, 14, 9, 30))
  const next = buildNextOccurrence({
    user_id: 'user-id',
    series_id: 'series-id',
    title: 'Legacy task',
    description: null,
    priority: 'medium',
    recurrence: 'daily',
    status: 'active',
    due_at: due,
  })

  const expected = new Date(due)
  expected.setDate(expected.getDate() + 1)

  expect(next.due_at).toBe(dueAt(expected))
  expect(localParts(next.due_at)).toMatchObject({ hour: 9, minute: 30 })
  expect(next).not.toHaveProperty('timezone')
  expect(next).not.toHaveProperty('time_zone')
})
