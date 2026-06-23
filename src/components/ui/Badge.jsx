import React from 'react'

const VARIANTS = {
  pending:     'badge badge-pending',
  'in progress': 'badge badge-in-progress',
  completed:   'badge badge-completed',
  urgent:      'badge badge-urgent',
  low:         'badge bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  medium:      'badge bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  high:        'badge bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
}

const DOTS = {
  pending:     '🟡',
  'in progress': '🔵',
  completed:   '🟢',
  urgent:      '🔴',
  low:         '⚪',
  medium:      '🟠',
  high:        '🔴',
}

/**
 * Status/priority badge.
 * Props:
 *   label   — string (pending | in progress | completed | urgent | low | medium | high)
 *   showDot — boolean (default true)
 */
export default function Badge({ label, showDot = true }) {
  const key = label?.toLowerCase() || ''
  const cls = VARIANTS[key] || 'badge bg-slate-100 text-slate-600'
  const dot = DOTS[key]

  return (
    <span className={cls}>
      {showDot && dot && <span aria-hidden="true">{dot}</span>}
      {label}
    </span>
  )
}
