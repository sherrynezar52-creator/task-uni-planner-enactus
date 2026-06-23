import React, { useRef, useEffect } from 'react'
import { motion, useSpring, useMotionValue } from 'framer-motion'

/**
 * Animated course progress bar.
 * Props:
 *   course      — { name, color, id }
 *   completed   — number
 *   total       — number
 *   delay       — number (seconds)
 */
export default function CourseProgressBar({ course, completed, total, delay = 0 }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  const motionPct = useMotionValue(0)
  const springPct = useSpring(motionPct, { stiffness: 60, damping: 18 })

  useEffect(() => {
    const timer = setTimeout(() => motionPct.set(pct), delay * 1000 + 300)
    return () => clearTimeout(timer)
  }, [pct, delay, motionPct])

  const getColor = () => {
    if (pct >= 80) return '#10b981'  // emerald
    if (pct >= 50) return '#6366f1'  // indigo
    if (pct >= 25) return '#f59e0b'  // amber
    return '#f43f5e'                  // rose
  }

  return (
    <motion.div
      className="glass-card-sm p-4"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: delay + 0.2, duration: 0.4 }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: course.color || '#6366f1' }}
          />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
            {course.name}
          </span>
        </div>
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 flex-shrink-0 ml-2">
          {completed}/{total} tasks
        </span>
      </div>

      {/* Track */}
      <div className="progress-bar-track">
        <motion.div
          className="progress-bar-fill"
          style={{
            width: springPct.get() + '%',
            background: `linear-gradient(90deg, ${course.color || '#6366f1'}, ${getColor()})`,
          }}
          animate={{ width: pct + '%' }}
          transition={{ duration: 0.8, delay: delay + 0.3, ease: [0.34, 1.56, 0.64, 1] }}
        />
      </div>

      {/* Percentage label */}
      <div className="flex justify-end mt-1">
        <span className="text-xs font-bold" style={{ color: course.color || '#6366f1' }}>
          {pct}%
        </span>
      </div>
    </motion.div>
  )
}
