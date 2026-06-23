import React, { createContext, useContext, useCallback } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generateId } from '../utils/dateHelpers'

/* ──────────────────────────────────────────────
   Seed Data (shown on first load)
────────────────────────────────────────────── */
const SEED_COURSES = [
  { id: generateId(), name: 'Data Structures', instructor: 'Dr. Ahmed', credits: 3, color: '#6366f1' },
  { id: generateId(), name: 'Calculus II',     instructor: 'Dr. Sara',  credits: 4, color: '#ec4899' },
  { id: generateId(), name: 'Physics Lab',     instructor: 'Dr. Omar',  credits: 2, color: '#10b981' },
]

const SEED_ASSIGNMENTS = [
  {
    id: generateId(), title: 'Linked List Implementation', courseId: SEED_COURSES[0].id,
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    priority: 'High', status: 'In Progress', description: 'Implement singly and doubly linked lists.',
  },
  {
    id: generateId(), title: 'Integration Practice Set', courseId: SEED_COURSES[1].id,
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
    priority: 'Medium', status: 'Pending', description: 'Problems 1–20 from chapter 7.',
  },
  {
    id: generateId(), title: 'Lab Report #3', courseId: SEED_COURSES[2].id,
    dueDate: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0],
    priority: 'High', status: 'Pending', description: 'Write up the pendulum experiment.',
  },
  {
    id: generateId(), title: 'Binary Search Tree', courseId: SEED_COURSES[0].id,
    dueDate: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0],
    priority: 'Low', status: 'Completed', description: 'BST insert, delete, search.',
  },
]

const SEED_EXAMS = [
  {
    id: generateId(), subject: 'Data Structures Midterm',
    date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
    location: 'Hall A - Room 201', notes: 'Focus on trees and graphs.',
  },
  {
    id: generateId(), subject: 'Calculus Final',
    date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 16),
    location: 'Hall B - Room 105', notes: 'Integration by parts, series.',
  },
]

const SEED_NOTES = [
  {
    id: generateId(), title: 'Study Tips', color: 'yellow',
    content: 'Review lecture slides before class. Use the Pomodoro technique: 25 min focus, 5 min break.',
    createdAt: new Date().toISOString(),
  },
  {
    id: generateId(), title: 'Office Hours', color: 'blue',
    content: 'Dr. Ahmed: Mon & Wed 2–4 PM, Room 310\nDr. Sara: Tue & Thu 1–3 PM, Room 215',
    createdAt: new Date().toISOString(),
  },
]

/* ──────────────────────────────────────────────
   Context
────────────────────────────────────────────── */
const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [courses,     setCourses]     = useLocalStorage('uni-courses',     SEED_COURSES)
  const [assignments, setAssignments] = useLocalStorage('uni-assignments',  SEED_ASSIGNMENTS)
  const [exams,       setExams]       = useLocalStorage('uni-exams',        SEED_EXAMS)
  const [notes,       setNotes]       = useLocalStorage('uni-notes',        SEED_NOTES)

  /* ── COURSES ── */
  const addCourse = useCallback((course) => {
    setCourses(prev => [...prev, { ...course, id: generateId() }])
  }, [setCourses])

  const deleteCourse = useCallback((id) => {
    setCourses(prev => prev.filter(c => c.id !== id))
    // Cascade: remove assignments for this course
    setAssignments(prev => prev.filter(a => a.courseId !== id))
  }, [setCourses, setAssignments])

  const updateCourse = useCallback((id, changes) => {
    setCourses(prev => prev.map(c => c.id === id ? { ...c, ...changes } : c))
  }, [setCourses])

  /* ── ASSIGNMENTS ── */
  const addAssignment = useCallback((assignment) => {
    setAssignments(prev => [...prev, { ...assignment, id: generateId() }])
  }, [setAssignments])

  const updateAssignment = useCallback((id, changes) => {
    setAssignments(prev => prev.map(a => a.id === id ? { ...a, ...changes } : a))
  }, [setAssignments])

  const deleteAssignment = useCallback((id) => {
    setAssignments(prev => prev.filter(a => a.id !== id))
  }, [setAssignments])

  /* ── EXAMS ── */
  const addExam = useCallback((exam) => {
    setExams(prev => [...prev, { ...exam, id: generateId() }])
  }, [setExams])

  const deleteExam = useCallback((id) => {
    setExams(prev => prev.filter(e => e.id !== id))
  }, [setExams])

  /* ── NOTES ── */
  const addNote = useCallback((note) => {
    setNotes(prev => [...prev, { ...note, id: generateId(), createdAt: new Date().toISOString() }])
  }, [setNotes])

  const updateNote = useCallback((id, changes) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...changes } : n))
  }, [setNotes])

  const deleteNote = useCallback((id) => {
    setNotes(prev => prev.filter(n => n.id !== id))
  }, [setNotes])

  const value = {
    courses, addCourse, updateCourse, deleteCourse,
    assignments, addAssignment, updateAssignment, deleteAssignment,
    exams, addExam, deleteExam,
    notes, addNote, updateNote, deleteNote,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

/** Convenience hook — throws if used outside AppProvider */
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within <AppProvider>')
  return ctx
}
