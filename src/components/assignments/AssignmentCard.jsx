import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdDelete, MdCheckCircle, MdRadioButtonUnchecked, MdAccessTime, MdTimer } from 'react-icons/md'
import Badge from '../ui/Badge'
import { isUrgent } from '../../utils/dateHelpers'
import { useCountdown } from '../../hooks/useCountdown'
import { format, parseISO, isValid } from 'date-fns'

/* ──────────────────────────────────────────────
   Status cycle: Pending → In Progress → Completed
────────────────────────────────────────────── */
const STATUS_CYCLE = ['Pending', 'In Progress', 'Completed']

function nextStatus(current) {
  const idx = STATUS_CYCLE.indexOf(current)
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]
}

/**
 * Single assignment card.
 * Props:
 *   assignment  — object
 *   course      — { name, color } | undefined
 *   onUpdate    — function(id, changes)
 *   onDelete    — function(id)
 *   onComplete  — function() — triggered when status → Completed
 *   index       — number (for stagger)
 */
export default function AssignmentCard({ assignment, course, onUpdate, onDelete, onComplete, index }) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  const cycleStatus = () => {
    const next = nextStatus(assignment.status)
    onUpdate(assignment.id, { status: next })
    if (next === 'Completed') onComplete?.()
  }

  const urgent      = isUrgent(assignment.dueDate)
  const isCompleted = assignment.status === 'Completed'

  // Build full datetime for countdown (treat date-only as end of that day)
  const deadlineISO = assignment.dueDate
    ? `${assignment.dueDate}T23:59:59`
    : null
  const { days, hours, minutes, seconds, isPast } = useCountdown(deadlineISO)

  const formattedDate = (() => {
    try {
      const d = parseISO(assignment.dueDate)
      return isValid(d) ? format(d, 'MMM d, yyyy') : assignment.dueDate
    } catch { return assignment.dueDate }
  })()

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -30, scale: 0.95 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`glass-card-sm p-4 group transition-all duration-300
        ${isCompleted ? 'opacity-70' : ''}
        ${urgent && !isCompleted ? 'ring-1 ring-rose-400/60' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        {/* Status toggle button */}
        <button
          onClick={cycleStatus}
          className="mt-0.5 flex-shrink-0 transition-all duration-200 hover:scale-110 active:scale-90"
          aria-label={`Toggle status (currently ${assignment.status})`}
          id={`status-toggle-${assignment.id}`}
        >
          {isCompleted
            ? <MdCheckCircle size={22} className="text-emerald-500" />
            : <MdRadioButtonUnchecked size={22} className="text-slate-300 dark:text-slate-600 hover:text-indigo-400" />
          }
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={`font-semibold text-sm text-slate-800 dark:text-slate-100 truncate
              ${isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
              {assignment.title}
            </h4>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              <button
                onClick={() => setConfirmDelete(true)}
                className="btn-ghost p-1 text-rose-400 hover:text-rose-600"
                aria-label="Delete assignment"
              >
                <MdDelete size={15} />
              </button>
            </div>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            {/* Course chip */}
            {course && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white"
                style={{ backgroundColor: course.color }}
              >
                {course.name}
              </span>
            )}

            {/* Status badge */}
            <Badge label={assignment.status} />

            {/* Priority badge */}
            <Badge label={assignment.priority} showDot={false} />

            {/* Due date */}
            {assignment.dueDate && (
              <span className={`flex items-center gap-1 text-[11px] font-medium
                ${urgent && !isCompleted ? 'text-rose-500 dark:text-rose-400' : 'text-slate-400 dark:text-slate-500'}`}>
                <MdAccessTime size={12} />
                {formattedDate}
                {urgent && !isCompleted && ' ⚡'}
              </span>
            )}
          </div>

          {/* Description */}
          {assignment.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 truncate-2">
              {assignment.description}
            </p>
          )}

          {/* ── Live Deadline Timer ── */}
          {!isCompleted && deadlineISO && (
            <div className={`mt-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold w-fit
              ${ isPast
                  ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400'
                  : urgent
                    ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 animate-pulse'
                    : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
              }`}
            >
              <MdTimer size={13} />
              {isPast
                ? 'OVERDUE'
                : days > 0
                  ? `${days}d ${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`
                  : `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`
              }
            </div>
          )}
          {isCompleted && (
            <div className="mt-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold w-fit bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">
              ✓ Completed
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 pt-3 border-t border-rose-200 dark:border-rose-800 flex items-center justify-between"
          >
            <p className="text-xs text-rose-600 dark:text-rose-400">Delete this assignment?</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmDelete(false)} className="btn-ghost text-xs px-3 py-1">Cancel</button>
              <button onClick={() => onDelete(assignment.id)} className="btn-danger text-xs px-3 py-1">Delete</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
