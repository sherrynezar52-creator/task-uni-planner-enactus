import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppProvider } from './context/AppContext'
import { useDarkMode } from './hooks/useDarkMode'
import AnimatedBackground from './components/ui/AnimatedBackground'
import Sidebar from './components/layout/Sidebar'
import Navbar from './components/layout/Navbar'
import Dashboard from './components/dashboard/Dashboard'
import CourseManager from './components/courses/CourseManager'
import AssignmentTracker from './components/assignments/AssignmentTracker'
import ExamCountdown from './components/exams/ExamCountdown'
import NotesSection from './components/notes/NotesSection'
import CalendarView from './components/calendar/CalendarView'
import WeeklyWins from './components/weekly/WeeklyWins'

/* ──────────────────────────────────────────────
   Page transition variants
────────────────────────────────────────────── */
const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
}

/* ──────────────────────────────────────────────
   View → Component map
────────────────────────────────────────────── */
const VIEWS = {
  dashboard:   <Dashboard />,
  courses:     <CourseManager />,
  assignments: <AssignmentTracker />,
  exams:       <ExamCountdown />,
  notes:       <NotesSection />,
  calendar:    <CalendarView />,
  weekly:      <WeeklyWins />,
}

/* ──────────────────────────────────────────────
   Inner app (needs AppProvider context)
────────────────────────────────────────────── */
function AppInner() {
  const [isDark, toggleDark] = useDarkMode()
  const [activeView, setActiveView] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 flex relative">
      {/* Animated orb background */}
      <AnimatedBackground />

      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        isMobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
      />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-screen relative z-10">
        {/* Navbar */}
        <Navbar
          activeView={activeView}
          isDark={isDark}
          toggleDark={toggleDark}
          openMobile={() => setMobileOpen(true)}
        />

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              {VIEWS[activeView]}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────────
   Root App wrapped in AppProvider
────────────────────────────────────────────── */
export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  )
}
