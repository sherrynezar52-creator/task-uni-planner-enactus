import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdDelete, MdMenuBook, MdPerson, MdCreditScore } from 'react-icons/md'
import { useApp } from '../../context/AppContext'
import Modal from '../ui/Modal'

/* ──────────────────────────────────────────────
   Preset course colors
────────────────────────────────────────────── */
const COURSE_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#10b981',
  '#f59e0b', '#3b82f6', '#f43f5e', '#06b6d4',
  '#84cc16', '#f97316',
]

/* ──────────────────────────────────────────────
   Add Course Form
────────────────────────────────────────────── */
function AddCourseForm({ onSubmit, onClose }) {
  const [form, setForm] = useState({
    name: '', instructor: '', credits: '3', color: COURSE_COLORS[0],
  })

  const handle = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSubmit({ ...form, credits: Number(form.credits) })
    onClose()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Course Name *
        </label>
        <input
          id="course-name"
          name="name"
          value={form.name}
          onChange={handle}
          placeholder="e.g. Data Structures"
          className="input-base"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Instructor
        </label>
        <input
          id="course-instructor"
          name="instructor"
          value={form.instructor}
          onChange={handle}
          placeholder="Dr. Name"
          className="input-base"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
          Credit Hours
        </label>
        <input
          id="course-credits"
          name="credits"
          type="number"
          min="1"
          max="6"
          value={form.credits}
          onChange={handle}
          className="input-base"
        />
      </div>

      {/* Color picker */}
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Course Color
        </label>
        <div className="flex gap-2 flex-wrap">
          {COURSE_COLORS.map(color => (
            <button
              key={color}
              type="button"
              onClick={() => setForm(prev => ({ ...prev, color }))}
              className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 active:scale-95"
              style={{
                backgroundColor: color,
                borderColor: form.color === color ? '#fff' : 'transparent',
                boxShadow: form.color === color ? `0 0 0 3px ${color}60` : 'none',
              }}
              aria-label={`Select color ${color}`}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1">Add Course</button>
      </div>
    </form>
  )
}

/* ──────────────────────────────────────────────
   Course Card
────────────────────────────────────────────── */
function CourseCard({ course, assignmentCount, completedCount, onDelete, index }) {
  const pct = assignmentCount > 0 ? Math.round((completedCount / assignmentCount) * 100) : 0

  return (
    <motion.div
      className="glass-card p-5 flex flex-col gap-3 group relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.07 }}
      layout
    >
      {/* Accent top bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
        style={{ backgroundColor: course.color }}
      />

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-md"
            style={{ backgroundColor: course.color }}
          >
            {course.name[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 truncate">{course.name}</h3>
            {course.instructor && (
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <MdPerson size={12} />{course.instructor}
              </p>
            )}
          </div>
        </div>

        <button
          onClick={() => onDelete(course.id)}
          className="btn-ghost opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
          aria-label={`Delete ${course.name}`}
        >
          <MdDelete size={16} />
        </button>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm">
        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <MdCreditScore size={14} />
          {course.credits} credits
        </span>
        <span className="text-slate-400">·</span>
        <span className="text-slate-500 dark:text-slate-400">
          {completedCount}/{assignmentCount} tasks
        </span>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
          <span>Progress</span>
          <span className="font-semibold" style={{ color: course.color }}>{pct}%</span>
        </div>
        <div className="progress-bar-track">
          <motion.div
            className="progress-bar-fill"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, delay: index * 0.07 + 0.2, ease: [0.34, 1.56, 0.64, 1] }}
            style={{ background: `linear-gradient(90deg, ${course.color}88, ${course.color})` }}
          />
        </div>
      </div>
    </motion.div>
  )
}

/* ──────────────────────────────────────────────
   Course Manager Page
────────────────────────────────────────────── */
export default function CourseManager() {
  const { courses, assignments, addCourse, deleteCourse } = useApp()
  const [modalOpen, setModalOpen] = useState(false)

  const getStats = (courseId) => {
    const ca = assignments.filter(a => a.courseId === courseId)
    return { total: ca.length, completed: ca.filter(a => a.status === 'Completed').length }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-2xl font-extrabold gradient-text">Course Manager</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {courses.length} course{courses.length !== 1 ? 's' : ''} enrolled
          </p>
        </div>
        <motion.button
          onClick={() => setModalOpen(true)}
          className="btn-primary flex items-center gap-2"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          id="add-course-btn"
        >
          <MdAdd size={20} />
          <span className="hidden sm:inline">Add Course</span>
        </motion.button>
      </motion.div>

      {/* Course Grid */}
      {courses.length === 0 ? (
        <motion.div
          className="glass-card p-12 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <MdMenuBook size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="font-semibold text-slate-500 dark:text-slate-400">No courses yet</h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Add your first course to get started</p>
          <button onClick={() => setModalOpen(true)} className="btn-primary mt-4">
            Add Your First Course
          </button>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {courses.map((course, i) => {
              const { total, completed } = getStats(course.id)
              return (
                <CourseCard
                  key={course.id}
                  course={course}
                  assignmentCount={total}
                  completedCount={completed}
                  onDelete={deleteCourse}
                  index={i}
                />
              )
            })}
          </div>
        </AnimatePresence>
      )}

      {/* Add Course Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Course">
        <AddCourseForm onSubmit={addCourse} onClose={() => setModalOpen(false)} />
      </Modal>
    </div>
  )
}
