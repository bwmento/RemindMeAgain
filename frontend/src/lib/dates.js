// Array of standard weekday abbreviations for calendar headers
export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/**
 * Converts a JavaScript Date object into a 'YYYY-MM-DD' string key.
 * @param {Date} date - The Date object to format.
 * @returns {string} Formatted date string (e.g., '2026-06-06').
 */
export function dateKey(date) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Safely parses a date/time input into a valid Date object.
 * Handles strings (converting space separators to 'T' for ISO compatibility) and existing Date instances.
 * @param {string|Date} value - The date/time value to parse.
 * @returns {Date|null} A Date object or null if invalid/empty.
 */
export function parseDateTime(value) {
  if (!value) return null
  if (value instanceof Date) return value
  return new Date(String(value).replace(' ', 'T'))
}

/**
 * Splits a datetime value into separate date and time strings (useful for form inputs).
 * @param {string|Date} value - The datetime value to split.
 * @returns {Object} An object containing { date, time } strings.
 */
export function splitDateTime(value) {
  const date = parseDateTime(value)
  if (!date || Number.isNaN(date.getTime())) {
    return { date: '', time: '' }
  }
  const pad = (part) => String(part).padStart(2, '0')
  return {
    date: dateKey(date),
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  }
}

/**
 * Combines separate date and time strings back into a database-compatible timestamp format.
 * @param {string} date - Date string ('YYYY-MM-DD').
 * @param {string} time - Time string ('HH:MM').
 * @returns {string} Combined datetime string ('YYYY-MM-DD HH:MM:00').
 */
export function combineDateTime(date, time) {
  return `${date} ${time}:00`
}

/**
 * Formats a datetime value into a human-readable local date and time string.
 * @param {string|Date} value - The datetime value to format.
 * @returns {string} Formatted string (e.g., 'Jun 6, 2026, 3:10 PM') or empty string if invalid.
 */
export function formatDateTime(value) {
  const date = parseDateTime(value)
  if (!date || Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * Formats a date key ('YYYY-MM-DD') into a short day label (e.g., 'Jun 6').
 * @param {string} key - The date key string.
 * @returns {string} Formatted label or original key if invalid.
 */
export function formatDayLabel(key) {
  const date = parseDateTime(`${key} 00:00:00`)
  if (!date || Number.isNaN(date.getTime())) return key
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

/**
 * Formats a given year and month index into a localized month and year header string.
 * @param {number} year - Four-digit year (e.g., 2026).
 * @param {number} month - Zero-indexed month (0 = January, 5 = June).
 * @returns {string} Formatted header string (e.g., 'June 2026').
 */
export function formatMonthLabel(year, month) {
  return new Date(year, month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

/**
 * Checks if an event overlaps with or occurs on a specific calendar day.
 * @param {Object} event - Event object with `start_time` and `end_time`.
 * @param {Date} day - The target Date object representing a single day.
 * @returns {boolean} True if the event falls on that day.
 */
export function eventOccursOn(event, day) {
  const start = parseDateTime(event.start_time)
  const end = parseDateTime(event.end_time)
  if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate())
  const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59, 59, 999)
  return start <= dayEnd && end >= dayStart
}

/**
 * Builds the cells for a month grid, including muted leading and trailing days.
 * @param {number} year - Four-digit year.
 * @param {number} month - Zero-indexed month.
 * @param {Array} events - Events to place on the days they occur.
 * @returns {Array} Cell objects with key, day, muted, and events.
 */
export function buildMonthCells(year, month, events) {
  const firstWeekday = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []

  for (let offset = firstWeekday; offset > 0; offset -= 1) {
    const date = new Date(year, month, 1 - offset)
    cells.push({ key: `pad-start-${dateKey(date)}`, day: date.getDate(), muted: true, events: [] })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day)
    cells.push({
      key: dateKey(date),
      day,
      muted: false,
      events: events.filter((event) => eventOccursOn(event, date)),
    })
  }

  const trailing = (7 - (cells.length % 7)) % 7
  for (let extra = 1; extra <= trailing; extra += 1) {
    const date = new Date(year, month, daysInMonth + extra)
    cells.push({ key: `pad-end-${dateKey(date)}`, day: date.getDate(), muted: true, events: [] })
  }

  return cells
}

/**
 * Turns a recurrence rule into a short label.
 * @param {string|null} rule - Recurrence rule, or empty when the event does not repeat.
 * @returns {string} Display label.
 */
export function recurrenceLabel(rule) {
  if (!rule) return 'Does not repeat'
  if (rule === 'FREQ=WEEKLY') return 'Weekly'
  if (rule === 'FREQ=MONTHLY') return 'Monthly'
  return rule
}
