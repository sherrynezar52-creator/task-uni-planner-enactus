import React, { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'

/* ──────────────────────────────────────────────
   Paper Square Colors
────────────────────────────────────────────── */
const PAPER_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#10b981',
  '#f59e0b', '#3b82f6', '#f43f5e', '#06b6d4',
  '#a855f7', '#84cc16', '#f97316', '#d946ef',
]

/* ──────────────────────────────────────────────
   Generate random paper squares
────────────────────────────────────────────── */
function generatePapers(count = 12) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    color: PAPER_COLORS[i % PAPER_COLORS.length],
    size: 8 + Math.random() * 14,
    x: (Math.random() - 0.5) * 300,
    y: -(80 + Math.random() * 200),
    rotate: Math.random() * 720 - 360,
    delay: Math.random() * 0.3,
  }))
}

/* ──────────────────────────────────────────────
   ConfettiExplosion Component
   Props:
     trigger  — boolean; true = play animation
     onDone   — callback when animation completes
     origin   — { x, y } in viewport coords (optional)
────────────────────────────────────────────── */
export default function ConfettiExplosion({ trigger, onDone }) {
  const hasPlayed = useRef(false)

  useEffect(() => {
    if (!trigger || hasPlayed.current) return
    hasPlayed.current = true

    // canvas-confetti burst
    confetti({
      particleCount: 180,
      spread: 80,
      origin: { x: 0.5, y: 0.6 },
      colors: PAPER_COLORS,
      ticks: 200,
      gravity: 1.2,
      scalar: 1.1,
      shapes: ['square', 'circle'],
    })

    // Second burst slightly offset
    setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 50,
        origin: { x: 0.4, y: 0.6 },
        colors: ['#6366f1', '#ec4899', '#10b981'],
        ticks: 150,
        gravity: 1,
        scalar: 0.9,
      })
    }, 200)

    // Reset trigger after animation
    const timer = setTimeout(() => {
      hasPlayed.current = false
      onDone?.()
    }, 1500)

    return () => clearTimeout(timer)
  }, [trigger, onDone])

  const papers = generatePapers(14)

  return (
    <AnimatePresence>
      {trigger && (
        <div
          className="fixed inset-0 pointer-events-none flex items-center justify-center"
          style={{ zIndex: 9999 }}
          aria-hidden="true"
        >
          {papers.map(p => (
            <motion.div
              key={p.id}
              initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
              animate={{
                opacity: 0,
                x: p.x,
                y: p.y,
                rotate: p.rotate,
                scale: 0.2,
              }}
              transition={{
                duration: 1.0 + p.delay * 0.5,
                delay: p.delay,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
              style={{
                position: 'absolute',
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                borderRadius: Math.random() > 0.5 ? '50%' : '3px',
              }}
            />
          ))}

          {/* Celebration text */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="relative glass-card px-8 py-4 text-center"
          >
            <div className="text-3xl mb-1">🎉</div>
            <p className="text-lg font-bold gradient-text">Task Completed!</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Keep up the great work!</p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
