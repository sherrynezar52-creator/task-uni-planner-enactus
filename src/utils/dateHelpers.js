import { differenceInDays, differenceInHours, isPast, isValid, parseISO } from 'date-fns'

/**
 * Safely parse a date string. Returns null if invalid.
 * @param {string} dateStr
 * @returns {Date|null}
 */
export function safeParseDate(dateStr) {
  if (!dateStr) return null
  const parsed = parseISO(dateStr)
  return isValid(parsed) ? parsed : null
}

/**
 * Check if a date is within the next N days (default 3).
 * Returns false if date is null, invalid, or already past.
 *
 * @param {string} dateStr - ISO date string
 * @param {number} days - urgency window in days
 * @returns {boolean}
 */
export function isUrgent(dateStr, days = 3) {
  const date = safeParseDate(dateStr)
  if (!date) return false
  if (isPast(date)) return false
  const hoursUntil = differenceInHours(date, new Date())
  return hoursUntil <= days * 24
}

/**
 * Returns the number of days until a date. Negative if past.
 * Returns null if date is invalid.
 *
 * @param {string} dateStr
 * @returns {number|null}
 */
export function daysUntil(dateStr) {
  const date = safeParseDate(dateStr)
  if (!date) return null
  return differenceInDays(date, new Date())
}

/**
 * Find the nearest upcoming date from an array of date strings.
 * Returns null if none found.
 *
 * @param {string[]} dateStrings
 * @returns {string|null}
 */
export function nearestUpcomingDate(dateStrings) {
  const now = new Date()
  const upcoming = dateStrings
    .map(d => safeParseDate(d))
    .filter(d => d && !isPast(d))
    .sort((a, b) => a - b)
  return upcoming.length > 0 ? upcoming[0].toISOString() : null
}

/**
 * Format milliseconds as DD:HH:MM:SS string.
 * @param {number} ms
 * @returns {string}
 */
export function formatDuration(ms) {
  if (ms <= 0) return '00:00:00:00'
  const totalSeconds = Math.floor(ms / 1000)
  const days    = Math.floor(totalSeconds / 86400)
  const hours   = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return [days, hours, minutes, seconds]
    .map(n => String(n).padStart(2, '0'))
    .join(':')
}

/**
 * Generate a unique ID.
 * @returns {string}
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
