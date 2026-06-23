import React, { useEffect, useRef } from 'react'
import { motion, useSpring, useMotionValue, useTransform } from 'framer-motion'

/**
 * Animated stat card with count-up number.
 * Props:
 *   title   — string
 *   value   — number
 *   icon    — ReactElement
 *   color   — Tailwind color name (indigo, emerald, amber, rose)
 *   suffix  — string (e.g. '%', ' days')
 *   subtitle — string
 */
export default function StatCard({ title, value, icon, color, suffix = '', subtitle, delay = 0 }) {
  const colorMap = {
    indigo:  { bg: 'from-indigo-500 to-indigo-600',   ring: 'ring-indigo-200 dark:ring-indigo-800',  text: 'text-indigo-600 dark:text-indigo-400' },
    emerald: { bg: 'from-emerald-500 to-emerald-600', ring: 'ring-emerald-200 dark:ring-emerald-800', text: 'text-emerald-600 dark:text-emerald-400' },
    amber:   { bg: 'from-amber-500 to-amber-600',     ring: 'ring-amber-200 dark:ring-amber-800',    text: 'text-amber-600 dark:text-amber-400' },
    rose:    { bg: 'from-rose-500 to-rose-600',       ring: 'ring-rose-200 dark:ring-rose-800',      text: 'text-rose-600 dark:text-rose-400' },
    purple:  { bg: 'from-purple-500 to-purple-600',   ring: 'ring-purple-200 dark:ring-purple-800',  text: 'text-purple-600 dark:text-purple-400' },
    blue:    { bg: 'from-blue-500 to-blue-600',       ring: 'ring-blue-200 dark:ring-blue-800',      text: 'text-blue-600 dark:text-blue-400' },
  }

  const c = colorMap[color] || colorMap.indigo

  // Animated count-up
  const motionValue = useMotionValue(0)
  const springValue = useSpring(motionValue, { stiffness: 80, damping: 20 })
  const displayValue = useTransform(springValue, v => Math.round(v))
  const displayRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => motionValue.set(value), delay * 1000)
    return () => clearTimeout(timer)
  }, [value, delay, motionValue])

  useEffect(() => {
    return displayValue.on('change', v => {
      if (displayRef.current) displayRef.current.textContent = v + suffix
    })
  }, [displayValue, suffix])

  return (
    <motion.div
      className="glass-card p-5 flex items-start gap-4 group hover:shadow-xl transition-shadow duration-300"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -2 }}
    >
      {/* Icon */}
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.bg} flex items-center justify-center shadow-md flex-shrink-0 ring-4 ${c.ring}`}>
        <span className="text-white text-lg">{icon}</span>
      </div>

      {/* Text */}
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{title}</p>
        <p ref={displayRef} className={`text-2xl font-bold mt-0.5 ${c.text}`}>0{suffix}</p>
        {subtitle && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">{subtitle}</p>
        )}
      </div>
    </motion.div>
  )
}
