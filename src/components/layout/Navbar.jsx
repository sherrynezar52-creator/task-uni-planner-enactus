import React from 'react'
import { motion } from 'framer-motion'
import { MdMenu, MdWbSunny, MdNightlight } from 'react-icons/md'

const PAGE_TITLES = {
  dashboard:   'Dashboard',
  courses:     'Course Manager',
  assignments: 'Assignment Tracker',
  exams:       'Exam Countdown',
  notes:       'Notes',
  calendar:    'Calendar',
  weekly:      'Weekly Wins',
}

/**
 * Top navbar.
 * Props:
 *   activeView   — string
 *   isDark       — boolean
 *   toggleDark   — function
 *   openMobile   — function (open sidebar on mobile)
 */
export default function Navbar({ activeView, isDark, toggleDark, openMobile }) {
  return (
    <header className="sticky top-0 z-20 glass-card rounded-none border-b border-white/20 dark:border-slate-700/50 px-4 py-3 flex items-center justify-between">
      {/* Left: mobile hamburger + page title */}
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden btn-ghost p-2"
          onClick={openMobile}
          aria-label="Open navigation"
          id="mobile-menu-btn"
        >
          <MdMenu size={22} />
        </button>

        <div>
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100 leading-tight">
            {PAGE_TITLES[activeView] || 'UniPlanner'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Right: dark mode toggle */}
      <motion.button
        onClick={toggleDark}
        className="btn-ghost p-2 flex items-center gap-2"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Toggle dark mode"
        id="dark-mode-toggle"
      >
        <motion.div
          key={isDark ? 'moon' : 'sun'}
          initial={{ rotate: -90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          exit={{ rotate: 90, opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {isDark
            ? <MdWbSunny size={20} className="text-amber-400" />
            : <MdNightlight size={20} className="text-indigo-600" />
          }
        </motion.div>
        <span className="text-xs font-medium hidden sm:inline text-slate-600 dark:text-slate-300">
          {isDark ? 'Light' : 'Dark'}
        </span>
      </motion.button>
    </header>
  )
}
