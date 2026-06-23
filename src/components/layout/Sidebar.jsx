import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MdDashboard, MdMenuBook, MdAssignment, MdTimer,
  MdStickyNote2, MdClose, MdSchool, MdCalendarMonth, MdEmojiEvents
} from 'react-icons/md'

const NAV_ITEMS = [
  { id: 'dashboard',   label: 'Dashboard',       icon: MdDashboard     },
  { id: 'courses',     label: 'Courses',          icon: MdMenuBook      },
  { id: 'assignments', label: 'Assignments',      icon: MdAssignment    },
  { id: 'exams',       label: 'Exam Countdown',   icon: MdTimer         },
  { id: 'calendar',   label: 'Calendar',         icon: MdCalendarMonth },
  { id: 'notes',       label: 'Notes',            icon: MdStickyNote2   },
  { id: 'weekly',      label: 'Weekly Wins',      icon: MdEmojiEvents   },
]

/**
 * Sidebar navigation.
 * Props:
 *   activeView    — string (current page id)
 *   setActiveView — function
 *   isMobileOpen  — boolean (mobile drawer open?)
 *   closeMobile   — function
 */
export default function Sidebar({ activeView, setActiveView, isMobileOpen, closeMobile }) {
  const handleNav = (id) => {
    setActiveView(id)
    closeMobile()
  }

  const sidebarContent = (
    <div className="flex flex-col h-full py-6 px-3">
      {/* Logo */}
      <div className="flex items-center gap-3 px-3 mb-8">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
          <MdSchool className="text-white" size={20} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-tight">UniPlanner</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Academic Dashboard</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1" role="navigation" aria-label="Main navigation">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          const isActive = activeView === item.id
          return (
            <motion.button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`nav-item w-full text-left ${isActive ? 'active' : ''}`}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.97 }}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={20} className={isActive ? 'text-indigo-600 dark:text-indigo-400' : ''} />
              <span>{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className="ml-auto w-1.5 h-5 bg-indigo-500 rounded-full"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </motion.button>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto px-3 pt-4 border-t border-slate-200 dark:border-slate-700">
        <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
          Stay focused. Stay ahead. 🎓
        </p>
      </div>
    </div>
  )

  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 glass-card rounded-none border-r border-white/20 dark:border-slate-700/50 z-20">
        {sidebarContent}
      </aside>

      {/* ── Mobile Drawer ── */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 bg-black/50 z-30 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMobile}
            />

            {/* Drawer */}
            <motion.aside
              className="fixed top-0 left-0 h-full w-72 glass-card rounded-none z-40 lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            >
              <button
                onClick={closeMobile}
                className="absolute top-4 right-4 btn-ghost p-1.5"
                aria-label="Close menu"
              >
                <MdClose size={22} />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
