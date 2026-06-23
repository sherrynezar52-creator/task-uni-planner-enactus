import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdSearch, MdAssignment, MdFilterList } from 'react-icons/md'
import { useApp } from '../../context/AppContext'
import AssignmentCard from './AssignmentCard'
import Modal from '../ui/Modal'
import ConfettiExplosion from '../ui/ConfettiExplosion'

/* ──────────────────────────────────────────────
   Add Assignment Form
────────────────────────────────────────────── */
function AddAssignmentForm({ courses, onSubmit, onClose }) {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
  const [form, setForm] = useState({
    title: '', courseId: courses[0]?.id || '', dueDate: tomorrow,
    priority: 'Medium', status: 'Pending', description: '',
  })

  const handle = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return
    onSubmit(form)
    onClose()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title *</label>
        <input id="assign-title" name="title" value={form.title} onChange={handle}
          placeholder="e.g. Write lab report" className="input-base" required />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Course</label>
          <select id="assign-course" name="courseId" value={form.courseId} onChange={handle} className="input-base">
            <option value="">No course</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
          <input id="assign-due" name="dueDate" type="date" value={form.dueDate} onChange={handle} className="input-base" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
          <select id="assign-priority" name="priority" value={form.priority} onChange={handle} className="input-base">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
          <select id="assign-status" name="status" value={form.status} onChange={handle} className="input-base">
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
        <textarea id="assign-desc" name="description" value={form.description} onChange={handle}
          rows={3} placeholder="Optional notes..." className="input-base resize-none" />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1">Add Assignment</button>
      </div>
    </form>
  )
}

/* ──────────────────────────────────────────────
   Assignment Tracker Page
────────────────────────────────────────────── */
export default function AssignmentTracker() {
  const { courses, assignments, addAssignment, updateAssignment, deleteAssignment } = useApp()
  const [modalOpen,   setModalOpen]   = useState(false)
  const [search,      setSearch]      = useState('')
  const [filterStatus, setFilter]     = useState('All')
  const [sortBy,      setSortBy]      = useState('dueDate')
  const [confetti,    setConfetti]    = useState(false)

  // ── Filter + Search + Sort ──
  const processed = useMemo(() => {
    let list = [...assignments]

    // Search
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q)
      )
    }

    // Filter by status
    if (filterStatus !== 'All') {
      list = list.filter(a => a.status === filterStatus)
    }

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'dueDate') return new Date(a.dueDate || 0) - new Date(b.dueDate || 0)
      if (sortBy === 'priority') {
        const ORDER = { High: 0, Medium: 1, Low: 2 }
        return (ORDER[a.priority] ?? 1) - (ORDER[b.priority] ?? 1)
      }
      if (sortBy === 'status') return a.status.localeCompare(b.status)
      if (sortBy === 'course') {
        const ca = courses.find(c => c.id === a.courseId)?.name || ''
        const cb = courses.find(c => c.id === b.courseId)?.name || ''
        return ca.localeCompare(cb)
      }
      return 0
    })

    return list
  }, [assignments, search, filterStatus, sortBy, courses])

  const getCourse = (courseId) => courses.find(c => c.id === courseId)

  const handleComplete = () => {
    setConfetti(true)
    setTimeout(() => setConfetti(false), 2000)
  }

  const counts = {
    All:         assignments.length,
    Pending:     assignments.filter(a => a.status === 'Pending').length,
    'In Progress': assignments.filter(a => a.status === 'In Progress').length,
    Completed:   assignments.filter(a => a.status === 'Completed').length,
  }

  return (
    <div className="space-y-5">
      {/* Confetti */}
      <ConfettiExplosion trigger={confetti} onDone={() => setConfetti(false)} />

      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-2xl font-extrabold gradient-text">Assignments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {assignments.length} total · {counts.Completed} completed
          </p>
        </div>
        <motion.button
          onClick={() => setModalOpen(true)}
          className="btn-primary flex items-center gap-2"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          id="add-assignment-btn"
        >
          <MdAdd size={20} />
          <span className="hidden sm:inline">Add Assignment</span>
        </motion.button>
      </motion.div>

      {/* Controls */}
      <motion.div
        className="glass-card p-4 space-y-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        {/* Search */}
        <div className="relative">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            id="assignment-search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search assignments..."
            className="input-base pl-10"
          />
        </div>

        {/* Filters & Sort row */}
        <div className="flex flex-wrap gap-2 items-center">
          {/* Status filter tabs */}
          <div className="flex gap-1 flex-wrap">
            {['All', 'Pending', 'In Progress', 'Completed'].map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200
                  ${filterStatus === s
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-white/60 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'}`}
              >
                {s} <span className="opacity-60">({counts[s] ?? 0})</span>
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="flex items-center gap-1.5 ml-auto">
            <MdFilterList size={16} className="text-slate-400" />
            <select
              id="assignment-sort"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white/70 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="dueDate">Sort by Due Date</option>
              <option value="priority">Sort by Priority</option>
              <option value="status">Sort by Status</option>
              <option value="course">Sort by Course</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Assignment List */}
      {processed.length === 0 ? (
        <motion.div
          className="glass-card p-12 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <MdAssignment size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="font-semibold text-slate-500 dark:text-slate-400">
            {search || filterStatus !== 'All' ? 'No matching assignments' : 'No assignments yet'}
          </h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
            {search || filterStatus !== 'All' ? 'Try adjusting your filters' : 'Add your first assignment above'}
          </p>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="space-y-3">
            {processed.map((a, i) => (
              <AssignmentCard
                key={a.id}
                assignment={a}
                course={getCourse(a.courseId)}
                onUpdate={updateAssignment}
                onDelete={deleteAssignment}
                onComplete={handleComplete}
                index={i}
              />
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Add Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Assignment" size="md">
        <AddAssignmentForm courses={courses} onSubmit={addAssignment} onClose={() => setModalOpen(false)} />
      </Modal>
    </div>
  )
}
