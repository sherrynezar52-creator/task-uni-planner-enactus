import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MdChevronLeft, MdChevronRight, MdCalendarToday,
  MdAssignment, MdTimer, MdCircle
} from 'react-icons/md'
import { useApp } from '../../context/AppContext'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameMonth, isSameDay, isToday,
  parseISO, isValid
} from 'date-fns'

/* ──────────────────────────────────────────────
   Helpers
────────────────────────────────────────────── */
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function safeParse(str) {
  if (!str) return null
  try {
    // Handle both "YYYY-MM-DD" and "YYYY-MM-DDTHH:mm"
    const d = parseISO(str.length === 10 ? str : str.slice(0, 10))
    return isValid(d) ? d : null
  } catch { return null }
}

/* ──────────────────────────────────────────────
   Day Cell
────────────────────────────────────────────── */
function DayCell({ day, currentMonth, assignments, exams, selectedDay, onSelect }) {
  const inMonth = isSameMonth(day, currentMonth)
  const isToday_ = isToday(day)
  const isSelected = selectedDay && isSameDay(day, selectedDay)

  // Events on this day
  const dayAssignments = assignments.filter(a => {
    const d = safeParse(a.dueDate)
    return d && isSameDay(d, day)
  })
  const dayExams = exams.filter(e => {
    const d = safeParse(e.date)
    return d && isSameDay(d, day)
  })

  const hasEvents = dayAssignments.length > 0 || dayExams.length > 0

  return (
    <motion.button
      onClick={() => onSelect(day)}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className={`relative w-full aspect-square flex flex-col items-center justify-start pt-1 rounded-xl text-xs font-medium transition-colors duration-150
        ${!inMonth ? 'opacity-30 cursor-default' : 'cursor-pointer'}
        ${isSelected
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-400/40'
          : isToday_
            ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-400'
            : 'hover:bg-white/60 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200'
        }
      `}
    >
      <span className="leading-none">{format(day, 'd')}</span>

      {/* Event dots */}
      {hasEvents && inMonth && (
        <div className="flex gap-0.5 mt-0.5 flex-wrap justify-center">
          {dayAssignments.slice(0, 3).map((a, i) => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white/80' : 'bg-indigo-500'}`}
            />
          ))}
          {dayExams.slice(0, 2).map((e, i) => (
            <span
              key={`e${i}`}
              className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white/70' : 'bg-rose-500'}`}
            />
          ))}
        </div>
      )}
    </motion.button>
  )
}

/* ──────────────────────────────────────────────
   Events Panel (for selected day)
────────────────────────────────────────────── */
function DayEventsPanel({ day, assignments, exams, courses }) {
  if (!day) return null

  const dayAssignments = assignments.filter(a => {
    const d = safeParse(a.dueDate)
    return d && isSameDay(d, day)
  })
  const dayExams = exams.filter(e => {
    const d = safeParse(e.date)
    return d && isSameDay(d, day)
  })

  if (dayAssignments.length === 0 && dayExams.length === 0) {
    return (
      <div className="text-center py-4 text-slate-400 dark:text-slate-500 text-sm">
        <MdCalendarToday size={24} className="mx-auto mb-1 opacity-40" />
        No events on this day
      </div>
    )
  }

  const getCourse = (id) => courses.find(c => c.id === id)

  return (
    <div className="space-y-2">
      {dayAssignments.map(a => {
        const course = getCourse(a.courseId)
        return (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-2.5 p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800/50"
          >
            <MdAssignment size={16} className="text-indigo-500 mt-0.5 flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{a.title}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                {course && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: course.color }}>
                    {course.name}
                  </span>
                )}
                <span className={`text-[10px] font-medium
                  ${a.status === 'Completed' ? 'text-emerald-500' :
                    a.status === 'In Progress' ? 'text-blue-500' : 'text-amber-500'}`}>
                  {a.status}
                </span>
              </div>
            </div>
          </motion.div>
        )
      })}

      {dayExams.map(e => (
        <motion.div
          key={e.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-start gap-2.5 p-2.5 rounded-lg bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800/50"
        >
          <MdTimer size={16} className="text-rose-500 mt-0.5 flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{e.subject}</p>
            {e.location && (
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{e.location}</p>
            )}
            <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">📝 Exam</span>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

/* ──────────────────────────────────────────────
   Calendar Page
────────────────────────────────────────────── */
export default function CalendarView() {
  const { assignments, exams, courses } = useApp()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(new Date())

  // Build grid: full weeks containing the month
  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth))
    const end = endOfWeek(endOfMonth(currentMonth))
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const prevMonth = () =>
    setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))
  const nextMonth = () =>
    setCurrentMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))
  const goToday = () => {
    setCurrentMonth(new Date())
    setSelectedDay(new Date())
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-2xl font-extrabold gradient-text">Calendar</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            All your deadlines & exams in one view
          </p>
        </div>
        <button onClick={goToday} className="btn-secondary flex items-center gap-1.5 text-sm">
          <MdCalendarToday size={16} /> Today
        </button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ── Calendar Grid ── */}
        <motion.div
          className="lg:col-span-2 glass-card p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-5">
            <motion.button
              onClick={prevMonth}
              className="btn-ghost p-2"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Previous month"
            >
              <MdChevronLeft size={22} />
            </motion.button>

            <AnimatePresence mode="wait">
              <motion.h2
                key={format(currentMonth, 'yyyy-MM')}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="text-lg font-bold text-slate-800 dark:text-slate-100"
              >
                {format(currentMonth, 'MMMM yyyy')}
              </motion.h2>
            </AnimatePresence>

            <motion.button
              onClick={nextMonth}
              className="btn-ghost p-2"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Next month"
            >
              <MdChevronRight size={22} />
            </motion.button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map(d => (
              <div key={d} className="text-center text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map(day => (
              <DayCell
                key={day.toISOString()}
                day={day}
                currentMonth={currentMonth}
                assignments={assignments}
                exams={exams}
                selectedDay={selectedDay}
                onSelect={setSelectedDay}
              />
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 justify-center">
            <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Assignment due
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Exam
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 ring-2 ring-indigo-400" /> Today
            </span>
          </div>
        </motion.div>

        {/* ── Selected Day Panel ── */}
        <motion.div
          className="glass-card p-5 flex flex-col"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="mb-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
              {selectedDay ? format(selectedDay, 'EEEE, MMM d') : 'Select a day'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Events & deadlines
            </p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 max-h-80">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedDay?.toISOString()}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <DayEventsPanel
                  day={selectedDay}
                  assignments={assignments}
                  exams={exams}
                  courses={courses}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Upcoming this month */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
              This Month
            </p>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {assignments
                .filter(a => {
                  const d = safeParse(a.dueDate)
                  return d && isSameMonth(d, currentMonth)
                })
                .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                .slice(0, 8)
                .map(a => (
                  <div key={a.id} className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 dark:text-slate-500 w-12 flex-shrink-0 font-mono">
                      {safeParse(a.dueDate) ? format(safeParse(a.dueDate), 'MMM d') : ''}
                    </span>
                    <span className="truncate text-slate-700 dark:text-slate-200">{a.title}</span>
                    <span className={`ml-auto w-2 h-2 rounded-full flex-shrink-0
                      ${a.status === 'Completed' ? 'bg-emerald-400' :
                        a.status === 'In Progress' ? 'bg-blue-400' : 'bg-amber-400'}`}
                    />
                  </div>
                ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
