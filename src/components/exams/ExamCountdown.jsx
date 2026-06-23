import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdDelete, MdTimer, MdLocationOn, MdNote } from 'react-icons/md'
import { useApp } from '../../context/AppContext'
import { useCountdown } from '../../hooks/useCountdown'
import Modal from '../ui/Modal'
import { format, parseISO, isPast, isValid } from 'date-fns'

/* ──────────────────────────────────────────────
   Countdown Block for a single exam
────────────────────────────────────────────── */
function ExamCountdownBlock({ exam }) {
  const { days, hours, minutes, seconds, isPast: past } = useCountdown(exam.date)

  const urgencyColor = () => {
    if (past) return { bg: 'bg-slate-100 dark:bg-slate-700', text: 'text-slate-400' }
    if (days < 1) return { bg: 'bg-rose-100 dark:bg-rose-900/40', text: 'text-rose-700 dark:text-rose-300' }
    if (days < 3) return { bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-700 dark:text-amber-300' }
    if (days < 7) return { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-700 dark:text-blue-300' }
    return { bg: 'bg-indigo-100 dark:bg-indigo-900/40', text: 'text-indigo-700 dark:text-indigo-300' }
  }

  const { bg, text } = urgencyColor()

  const digits = past
    ? [{ v: '00', label: 'Days' }, { v: '00', label: 'Hrs' }, { v: '00', label: 'Min' }, { v: '00', label: 'Sec' }]
    : [
      { v: String(days).padStart(2, '0'), label: 'Days' },
      { v: String(hours).padStart(2, '0'), label: 'Hrs' },
      { v: String(minutes).padStart(2, '0'), label: 'Min' },
      { v: String(seconds).padStart(2, '0'), label: 'Sec' },
    ]

  return (
    <div className="flex items-center gap-1 mt-3">
      {digits.map(({ v, label }, i) => (
        <React.Fragment key={label}>
          <div className="countdown-digit">
            <motion.span
              key={v}
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.15 }}
              className={`${bg} ${text} w-11 h-9 flex items-center justify-center rounded-lg text-base font-bold tabular-nums`}
            >
              {v}
            </motion.span>
            <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5 uppercase tracking-wide">
              {label}
            </span>
          </div>
          {i < 3 && (
            <span className={`${text} text-lg font-bold mb-3 opacity-60`}>:</span>
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

/* ──────────────────────────────────────────────
   Exam Card
────────────────────────────────────────────── */
function ExamCard({ exam, onDelete, index }) {
  const [confirmDelete, setConfirmDelete] = useState(false)

  const formattedDate = (() => {
    try {
      const d = parseISO(exam.date)
      return isValid(d) ? format(d, 'EEEE, MMMM d, yyyy · h:mm a') : exam.date
    } catch { return exam.date }
  })()

  const past = isPast(parseISO(exam.date))

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.08 }}
      className={`glass-card p-5 group ${past ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 truncate">{exam.subject}</h3>
            {past && <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400 text-[10px]">Past</span>}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
            <MdTimer size={12} /> {formattedDate}
          </p>

          {exam.location && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
              <MdLocationOn size={12} /> {exam.location}
            </p>
          )}

          {exam.notes && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 flex items-start gap-1">
              <MdNote size={12} className="mt-0.5 flex-shrink-0" />
              <span className="truncate-2">{exam.notes}</span>
            </p>
          )}

          {/* Countdown */}
          {!past && <ExamCountdownBlock exam={exam} />}
        </div>

        {/* Delete */}
        <button
          onClick={() => setConfirmDelete(true)}
          className="btn-ghost opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-rose-400"
          aria-label="Delete exam"
        >
          <MdDelete size={16} />
        </button>
      </div>

      {/* Delete confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 pt-3 border-t border-rose-200 dark:border-rose-800 flex items-center justify-between"
          >
            <p className="text-xs text-rose-600 dark:text-rose-400">Delete this exam?</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmDelete(false)} className="btn-ghost text-xs px-3 py-1">Cancel</button>
              <button onClick={() => onDelete(exam.id)} className="btn-danger text-xs px-3 py-1">Delete</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ──────────────────────────────────────────────
   Add Exam Form
────────────────────────────────────────────── */
function AddExamForm({ onSubmit, onClose }) {
  const defaultDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16)
  const [form, setForm] = useState({
    subject: '', date: defaultDate, location: '', notes: '',
  })

  const handle = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.subject.trim() || !form.date) return
    onSubmit(form)
    onClose()
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subject *</label>
        <input id="exam-subject" name="subject" value={form.subject} onChange={handle}
          placeholder="e.g. Data Structures Midterm" className="input-base" required />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date & Time *</label>
        <input id="exam-date" name="date" type="datetime-local" value={form.date} onChange={handle}
          className="input-base" required />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Location</label>
        <input id="exam-location" name="location" value={form.location} onChange={handle}
          placeholder="e.g. Hall A - Room 201" className="input-base" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Notes</label>
        <textarea id="exam-notes" name="notes" value={form.notes} onChange={handle}
          rows={2} placeholder="Topics to focus on..." className="input-base resize-none" />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1">Add Exam</button>
      </div>
    </form>
  )
}

/* ──────────────────────────────────────────────
   Exam Countdown Page
────────────────────────────────────────────── */
export default function ExamCountdown() {
  const { exams, addExam, deleteExam } = useApp()
  const [modalOpen, setModalOpen] = useState(false)

  const sorted = [...exams].sort((a, b) => new Date(a.date) - new Date(b.date))
  const upcoming = sorted.filter(e => !isPast(parseISO(e.date)))
  const past = sorted.filter(e => isPast(parseISO(e.date)))

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-2xl font-extrabold gradient-text">Exam Countdown</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {upcoming.length} upcoming · {past.length} past
          </p>
        </div>
        <motion.button
          onClick={() => setModalOpen(true)}
          className="btn-primary flex items-center gap-2"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          id="add-exam-btn"
        >
          <MdAdd size={20} />
          <span className="hidden sm:inline">Add Exam</span>
        </motion.button>
      </motion.div>

      {/* Upcoming */}
      {upcoming.length === 0 && (
        <motion.div className="glass-card p-12 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <MdTimer size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="font-semibold text-slate-500 dark:text-slate-400">No upcoming exams</h3>
          <button onClick={() => setModalOpen(true)} className="btn-primary mt-4">Schedule an Exam</button>
        </motion.div>
      )}

      <AnimatePresence mode="popLayout">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {upcoming.map((exam, i) => (
            <ExamCard key={exam.id} exam={exam} onDelete={deleteExam} index={i} />
          ))}
        </div>
      </AnimatePresence>

      {/* Past Exams */}
      {past.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-3">
            Past Exams
          </h3>
          <AnimatePresence>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {past.map((exam, i) => (
                <ExamCard key={exam.id} exam={exam} onDelete={deleteExam} index={i} />
              ))}
            </div>
          </AnimatePresence>
        </div>
      )}

      {/* Add Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Schedule New Exam">
        <AddExamForm onSubmit={addExam} onClose={() => setModalOpen(false)} />
      </Modal>
    </div>
  )
}
