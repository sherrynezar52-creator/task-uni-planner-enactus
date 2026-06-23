import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdDelete, MdSearch, MdStickyNote2, MdEdit, MdCheck } from 'react-icons/md'
import { useApp } from '../../context/AppContext'
import Modal from '../ui/Modal'
import { format, parseISO } from 'date-fns'

/* ──────────────────────────────────────────────
   Note colors
────────────────────────────────────────────── */
const NOTE_COLORS = ['yellow', 'blue', 'green', 'purple', 'pink', 'orange']

const COLOR_LABELS = {
  yellow: '🟡 Yellow',
  blue: '🔵 Blue',
  green: '🟢 Green',
  purple: '🟣 Purple',
  pink: '🩷 Pink',
  orange: '🟠 Orange',
}

/* ──────────────────────────────────────────────
   Note Card
────────────────────────────────────────────── */
function NoteCard({ note, onDelete, onUpdate, index }) {
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState(note.content)

  const saveEdit = () => {
    onUpdate(note.id, { content })
    setEditing(false)
  }

  const formattedDate = (() => {
    try { return format(parseISO(note.createdAt), 'MMM d') }
    catch { return '' }
  })()

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ delay: index * 0.06, type: 'spring', stiffness: 300, damping: 24 }}
      className={`note-${note.color} border rounded-xl p-4 group relative flex flex-col gap-2 min-h-[140px]`}
    >
      {/* Actions */}
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 flex-1 truncate">{note.title}</h4>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          {editing
            ? <button onClick={saveEdit} className="btn-ghost p-1 text-emerald-600"><MdCheck size={15} /></button>
            : <button onClick={() => setEditing(true)} className="btn-ghost p-1"><MdEdit size={15} /></button>
          }
          <button onClick={() => onDelete(note.id)} className="btn-ghost p-1 text-rose-400"><MdDelete size={15} /></button>
        </div>
      </div>

      {/* Content */}
      {editing ? (
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          onBlur={saveEdit}
          className="flex-1 w-full bg-transparent text-sm text-slate-700 dark:text-slate-200 resize-none focus:outline-none"
          autoFocus
          rows={4}
        />
      ) : (
        <p className="text-sm text-slate-600 dark:text-slate-300 flex-1 whitespace-pre-line truncate-2">{note.content}</p>
      )}

      {/* Footer */}
      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-auto">{formattedDate}</p>
    </motion.div>
  )
}

/* ──────────────────────────────────────────────
   Add Note Form
────────────────────────────────────────────── */
function AddNoteForm({ onSubmit, onClose }) {
  const [form, setForm] = useState({ title: '', content: '', color: 'yellow' })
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
        <input id="note-title" name="title" value={form.title} onChange={handle}
          placeholder="Note title..." className="input-base" required />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Content</label>
        <textarea id="note-content" name="content" value={form.content} onChange={handle}
          rows={5} placeholder="Write your note here..." className="input-base resize-none" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Color</label>
        <select id="note-color" name="color" value={form.color} onChange={handle} className="input-base">
          {NOTE_COLORS.map(c => <option key={c} value={c}>{COLOR_LABELS[c]}</option>)}
        </select>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1">Add Note</button>
      </div>
    </form>
  )
}

/* ──────────────────────────────────────────────
   Notes Section Page
────────────────────────────────────────────── */
export default function NotesSection() {
  const { notes, addNote, updateNote, deleteNote } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return notes
    const q = search.toLowerCase()
    return notes.filter(n =>
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q)
    )
  }, [notes, search])

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-2xl font-extrabold gradient-text">Notes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {notes.length} note{notes.length !== 1 ? 's' : ''}
          </p>
        </div>
        <motion.button
          onClick={() => setModalOpen(true)}
          className="btn-primary flex items-center gap-2"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          id="add-note-btn"
        >
          <MdAdd size={20} />
          <span className="hidden sm:inline">Add Note</span>
        </motion.button>
      </motion.div>

      {/* Search */}
      <motion.div className="relative" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          id="notes-search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search notes..."
          className="input-base pl-10"
        />
      </motion.div>

      {/* Notes Grid */}
      {filtered.length === 0 ? (
        <motion.div className="glass-card p-12 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <MdStickyNote2 size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="font-semibold text-slate-500 dark:text-slate-400">
            {search ? 'No matching notes' : 'No notes yet'}
          </h3>
          {!search && (
            <button onClick={() => setModalOpen(true)} className="btn-primary mt-4">Create First Note</button>
          )}
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((note, i) => (
              <NoteCard
                key={note.id}
                note={note}
                onDelete={deleteNote}
                onUpdate={updateNote}
                index={i}
              />
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Add Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Note">
        <AddNoteForm onSubmit={addNote} onClose={() => setModalOpen(false)} />
      </Modal>
    </div>
  )
}
