import React, { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdCheckCircle, MdEmojiEvents, MdStar, MdTrendingUp } from 'react-icons/md'
import { useApp } from '../../context/AppContext'
import { startOfWeek, endOfWeek, isWithinInterval, parseISO, isValid, format } from 'date-fns'

/* ──────────────────────────────────────────────
   Weekly Wins Page
   Shows every assignment completed in the
   current calendar week (Mon → Sun).
────────────────────────────────────────────── */
export default function WeeklyWins() {
  const { assignments, courses } = useApp()

  const now       = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }) // Monday
  const weekEnd   = endOfWeek(now,   { weekStartsOn: 1 })

  const getCourse = (id) => courses.find(c => c.id === id)

  // All completed assignments — we consider them "this week" if their due date
  // falls within the current week. If no due date, fall back to inclusion if status=Completed.
  const weekWins = useMemo(() => {
    return assignments.filter(a => {
      if (a.status !== 'Completed') return false
      const d = a.dueDate ? parseISO(a.dueDate) : null
      if (!d || !isValid(d)) return true // no date → always show in completed list
      return isWithinInterval(d, { start: weekStart, end: weekEnd })
    })
  }, [assignments, weekStart, weekEnd])

  // All completed regardless of week (for total count)
  const allCompleted = assignments.filter(a => a.status === 'Completed')

  // Motivational message based on count
  const motivation = () => {
    const n = weekWins.length
    if (n === 0) return { msg: "Start checking off tasks — you've got this! 💪", emoji: '🎯' }
    if (n <= 2)  return { msg: 'Great start! Keep building momentum.', emoji: '🚀' }
    if (n <= 5)  return { msg: "You're on fire! Amazing progress this week.", emoji: '🔥' }
    return { msg: "Absolutely crushing it, Sherry! 🏆", emoji: '🏆' }
  }

  const { msg, emoji } = motivation()

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-extrabold gradient-text">Weekly Wins 🏆</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {format(weekStart, 'MMM d')} – {format(weekEnd, 'MMM d, yyyy')}
        </p>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'This Week', value: weekWins.length,    icon: <MdCheckCircle />,  color: 'emerald' },
          { label: 'All Time',  value: allCompleted.length, icon: <MdEmojiEvents />, color: 'indigo' },
          { label: 'Streak',    value: `${Math.min(weekWins.length, 7)}d`, icon: <MdStar />, color: 'amber' },
        ].map(({ label, value, icon, color }, i) => (
          <motion.div
            key={label}
            className="glass-card p-4 text-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <div className={`text-2xl font-black
              ${color === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' :
                color === 'amber'   ? 'text-amber-600 dark:text-amber-400' :
                                      'text-indigo-600 dark:text-indigo-400'}`}>
              {value}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{label}</div>
          </motion.div>
        ))}
      </div>

      {/* Motivational Banner */}
      <motion.div
        className="glass-card p-5 flex items-center gap-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="text-4xl flex-shrink-0">{emoji}</div>
        <div>
          <p className="font-bold text-slate-800 dark:text-slate-100">{msg}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {weekWins.length === 0
              ? 'Complete assignments to see them appear here.'
              : `${weekWins.length} task${weekWins.length !== 1 ? 's' : ''} completed this week`}
          </p>
        </div>
      </motion.div>

      {/* Wins List */}
      <motion.div
        className="glass-card p-5"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <div className="flex items-center gap-2 mb-4">
          <MdTrendingUp className="text-indigo-500" size={20} />
          <h3 className="font-bold text-slate-800 dark:text-slate-100">
            Completed This Week
          </h3>
          {weekWins.length > 0 && (
            <span className="ml-auto badge badge-completed">{weekWins.length} done</span>
          )}
        </div>

        {weekWins.length === 0 ? (
          <div className="text-center py-10">
            <MdCheckCircle size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="font-medium text-slate-400 dark:text-slate-500">No completions yet this week</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Go to Assignments and mark tasks as Completed!
            </p>
          </div>
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {weekWins.map((a, i) => {
                const course = getCourse(a.courseId)
                return (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/40"
                  >
                    {/* Check icon */}
                    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 shadow-sm shadow-emerald-400/40">
                      <MdCheckCircle className="text-white" size={18} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate line-through decoration-emerald-400">
                        {a.title}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {course && (
                          <span
                            className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-white"
                            style={{ backgroundColor: course.color }}
                          >
                            {course.name}
                          </span>
                        )}
                        {a.dueDate && (
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            Due {format(parseISO(a.dueDate), 'MMM d')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Trophy */}
                    <span className="text-lg flex-shrink-0">
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '⭐'}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </AnimatePresence>
        )}
      </motion.div>

      {/* All-time completed (collapsed section) */}
      {allCompleted.length > weekWins.length && (
        <motion.div
          className="glass-card p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm mb-3 flex items-center gap-2">
            <MdEmojiEvents className="text-amber-500" size={18} />
            All-Time Achievements ({allCompleted.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
            {allCompleted.map(a => {
              const course = getCourse(a.courseId)
              return (
                <div key={a.id} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <MdCheckCircle size={14} className="text-emerald-400 flex-shrink-0" />
                  <span className="truncate">{a.title}</span>
                  {course && (
                    <span className="ml-auto flex-shrink-0 font-semibold text-[10px]"
                      style={{ color: course.color }}>
                      {course.name}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </motion.div>
      )}
    </div>
  )
}
