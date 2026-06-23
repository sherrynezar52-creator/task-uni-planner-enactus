import React, { useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MdMenuBook, MdCheckCircle, MdPendingActions,
  MdWarning, MdTimer, MdTrendingUp
} from 'react-icons/md'
import { useApp } from '../../context/AppContext'
import { isUrgent } from '../../utils/dateHelpers'
import { useCountdown } from '../../hooks/useCountdown'
import StatCard from './StatCard'
import CourseProgressBar from './CourseProgressBar'

/* ──────────────────────────────────────────────
   Exam Countdown Mini Widget
────────────────────────────────────────────── */
function NextExamWidget({ exams }) {
  const upcomingExam = useMemo(() => {
    const now = new Date()
    return exams
      .filter(e => new Date(e.date) > now)
      .sort((a, b) => new Date(a.date) - new Date(b.date))[0] || null
  }, [exams])

  const { days, hours, minutes, seconds, isPast } = useCountdown(upcomingExam?.date || null)

  if (!upcomingExam) {
    return (
      <div className="glass-card p-5 text-center text-slate-400 dark:text-slate-500">
        <MdTimer size={28} className="mx-auto mb-2 opacity-50" />
        <p className="text-sm">No upcoming exams</p>
      </div>
    )
  }

  const isUrgentExam = days < 3

  return (
    <motion.div
      className={`glass-card p-5 ${isUrgentExam ? 'ring-2 ring-rose-400/50' : ''}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5 }}
    >
      <div className="flex items-center gap-2 mb-3">
        <MdTimer size={18} className={isUrgentExam ? 'text-rose-500' : 'text-indigo-500'} />
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          Next Exam
        </span>
        {isUrgentExam && (
          <span className="badge badge-urgent text-[10px]">Soon!</span>
        )}
      </div>

      <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-3 truncate">{upcomingExam.subject}</h4>

      {/* Countdown digits */}
      <div className="flex gap-2 justify-center">
        {[
          { v: days,    label: 'Days' },
          { v: hours,   label: 'Hrs' },
          { v: minutes, label: 'Min' },
          { v: seconds, label: 'Sec' },
        ].map(({ v, label }) => (
          <div key={label} className="flex flex-col items-center">
            <motion.div
              key={v}
              initial={{ y: -6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={`w-12 h-10 rounded-lg flex items-center justify-center text-lg font-bold tabular-nums
                ${isUrgentExam
                  ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300'
                  : 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'}`}
            >
              {String(v).padStart(2, '0')}
            </motion.div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 uppercase">{label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

/* ──────────────────────────────────────────────
   Urgent Assignments List
────────────────────────────────────────────── */
function UrgentList({ assignments, courses }) {
  const urgent = useMemo(() =>
    assignments.filter(a => a.status !== 'Completed' && isUrgent(a.dueDate))
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  , [assignments])

  const getCourse = (courseId) => courses.find(c => c.id === courseId)

  if (urgent.length === 0) {
    return (
      <div className="text-center py-6 text-slate-400 dark:text-slate-500">
        <MdCheckCircle size={28} className="mx-auto mb-2 text-emerald-400" />
        <p className="text-sm">No urgent assignments! 🎉</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {urgent.map((a, i) => {
        const course = getCourse(a.courseId)
        const due    = new Date(a.dueDate)
        const today  = new Date()
        const diffMs = due - today
        const diffH  = Math.floor(diffMs / 3600000)
        return (
          <motion.div
            key={a.id}
            className="flex items-start gap-3 p-3 rounded-xl bg-rose-50/80 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <div
              className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0"
              style={{ backgroundColor: course?.color || '#f43f5e' }}
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{a.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {course?.name || 'Unknown'} · Due in {diffH < 24 ? `${diffH}h` : `${Math.ceil(diffH/24)}d`}
              </p>
            </div>
            <span className={`ml-auto badge text-[10px] flex-shrink-0 ${
              diffH < 24 ? 'badge-urgent' : 'badge-in-progress'
            }`}>
              {diffH < 24 ? 'Today!' : `${Math.ceil(diffH/24)}d`}
            </span>
          </motion.div>
        )
      })}
    </div>
  )
}

/* ──────────────────────────────────────────────
   Time-of-Day Greeting Helper
────────────────────────────────────────────── */
function useTimeGreeting() {
  const hour = new Date().getHours()

  if (hour >= 5 && hour < 12) {
    return {
      greeting: 'Good morning',
      icon: '☀️',
      iconLabel: 'sun',
      // Warm golden glow for sun
      iconStyle: {
        filter: 'drop-shadow(0 0 10px #fbbf24) drop-shadow(0 0 20px #f59e0b)',
        fontSize: '2rem',
      },
      subtext: "Rise and shine! Let's make today count ✨",
    }
  }
  if (hour >= 12 && hour < 17) {
    return {
      greeting: 'Good afternoon',
      icon: '🌤️',
      iconLabel: 'partly-sunny',
      iconStyle: { fontSize: '2rem' },
      subtext: "You're doing great — keep the momentum going! 💪",
    }
  }
  if (hour >= 17 && hour < 21) {
    return {
      greeting: 'Good evening',
      icon: '🌅',
      iconLabel: 'sunset',
      iconStyle: { fontSize: '2rem' },
      subtext: "Almost there! Finish strong today 🔥",
    }
  }
  return {
    greeting: 'Good night',
    icon: '🌙',
    iconLabel: 'moon',
    // Soft silver glow for moon
    iconStyle: {
      filter: 'drop-shadow(0 0 10px #a5b4fc) drop-shadow(0 0 22px #818cf8)',
      fontSize: '2rem',
    },
    subtext: "Burning the midnight oil, Sherry? Get some rest too! 💙",
  }
}

/* ──────────────────────────────────────────────
   Main Dashboard
────────────────────────────────────────────── */
export default function Dashboard() {
  const { courses, assignments, exams } = useApp()
  const { greeting, icon, iconLabel, iconStyle, subtext } = useTimeGreeting()

  // ── Computed analytics ──
  const totalCourses    = courses.length
  const completed       = assignments.filter(a => a.status === 'Completed').length
  const pending         = assignments.filter(a => a.status !== 'Completed').length
  const urgent          = assignments.filter(a => a.status !== 'Completed' && isUrgent(a.dueDate)).length

  // Per-course progress
  const courseProgress = useMemo(() =>
    courses.map(course => {
      const courseAssignments = assignments.filter(a => a.courseId === course.id)
      const doneCount         = courseAssignments.filter(a => a.status === 'Completed').length
      return { course, completed: doneCount, total: courseAssignments.length }
    })
  , [courses, assignments])

  return (
    <div className="space-y-6">
      {/* ── Header with dynamic sun/moon ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-4"
      >
        {/* Animated sun or moon icon */}
        <motion.span
          key={iconLabel}
          aria-label={iconLabel}
          role="img"
          style={iconStyle}
          initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
          className="select-none"
        >
          {icon}
        </motion.span>

        <div>
          <h1 className="text-2xl font-extrabold gradient-text">
            {greeting}, Sherry! 🎓
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {subtext}
          </p>
        </div>
      </motion.div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Courses"
          value={totalCourses}
          icon={<MdMenuBook />}
          color="indigo"
          delay={0.05}
          subtitle="Enrolled this semester"
        />
        <StatCard
          title="Completed"
          value={completed}
          icon={<MdCheckCircle />}
          color="emerald"
          delay={0.12}
          subtitle="Assignments done"
        />
        <StatCard
          title="Pending"
          value={pending}
          icon={<MdPendingActions />}
          color="amber"
          delay={0.19}
          subtitle="Still to do"
        />
        <StatCard
          title="Urgent"
          value={urgent}
          icon={<MdWarning />}
          color="rose"
          delay={0.26}
          subtitle="Due in 3 days"
        />
      </div>

      {/* ── Middle Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Course Progress */}
        <motion.div
          className="lg:col-span-2 glass-card p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <MdTrendingUp className="text-indigo-500" size={20} />
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Course Progress</h3>
          </div>

          {courses.length === 0 ? (
            <p className="text-center text-slate-400 py-6">Add courses to see progress</p>
          ) : (
            <div className="space-y-3">
              {courseProgress.map(({ course, completed: done, total }, i) => (
                <CourseProgressBar
                  key={course.id}
                  course={course}
                  completed={done}
                  total={total}
                  delay={i * 0.1}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* Next Exam Countdown */}
        <div className="space-y-4">
          <NextExamWidget exams={exams} />
        </div>
      </div>

      {/* ── Urgent Assignments ── */}
      <motion.div
        className="glass-card p-5"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <div className="flex items-center gap-2 mb-4">
          <MdWarning className="text-rose-500" size={20} />
          <h3 className="font-bold text-slate-800 dark:text-slate-100">Urgent Assignments</h3>
          {urgent > 0 && (
            <span className="ml-auto badge badge-urgent">{urgent} urgent</span>
          )}
        </div>
        <UrgentList assignments={assignments} courses={courses} />
      </motion.div>
    </div>
  )
}
