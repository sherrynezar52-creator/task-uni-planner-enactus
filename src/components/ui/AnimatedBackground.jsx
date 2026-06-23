import React, { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

/* ──────────────────────────────────────────────
   Orb configuration — each orb has a fixed
   random base position and a "depth" factor that
   controls how strongly it follows the cursor.
────────────────────────────────────────────── */
const ORBS = [
  { id: 0,  size: 320, color: '#6366f1', x: 10,  y: 15,  depth: 0.04, opacity: 0.35 },
  { id: 1,  size: 260, color: '#8b5cf6', x: 80,  y: 60,  depth: 0.07, opacity: 0.30 },
  { id: 2,  size: 200, color: '#ec4899', x: 50,  y: 80,  depth: 0.05, opacity: 0.28 },
  { id: 3,  size: 280, color: '#10b981', x: 20,  y: 70,  depth: 0.03, opacity: 0.25 },
  { id: 4,  size: 180, color: '#f59e0b', x: 65,  y: 20,  depth: 0.09, opacity: 0.30 },
  { id: 5,  size: 240, color: '#3b82f6', x: 90,  y: 45,  depth: 0.06, opacity: 0.28 },
  { id: 6,  size: 160, color: '#f43f5e', x: 35,  y: 35,  depth: 0.12, opacity: 0.32 },
  { id: 7,  size: 300, color: '#06b6d4', x: 5,   y: 90,  depth: 0.02, opacity: 0.22 },
  { id: 8,  size: 140, color: '#a855f7', x: 75,  y: 10,  depth: 0.14, opacity: 0.35 },
  { id: 9,  size: 220, color: '#84cc16', x: 45,  y: 55,  depth: 0.08, opacity: 0.25 },
  { id: 10, size: 190, color: '#f97316', x: 25,  y: 50,  depth: 0.10, opacity: 0.28 },
  { id: 11, size: 260, color: '#6366f1', x: 60,  y: 85,  depth: 0.05, opacity: 0.30 },
  { id: 12, size: 120, color: '#ec4899', x: 88,  y: 75,  depth: 0.15, opacity: 0.38 },
  { id: 13, size: 350, color: '#0ea5e9', x: 0,   y: 30,  depth: 0.02, opacity: 0.20 },
  { id: 14, size: 170, color: '#d946ef', x: 55,  y: 5,   depth: 0.11, opacity: 0.33 },
]

/* ──────────────────────────────────────────────
   Individual Orb
────────────────────────────────────────────── */
function Orb({ orb, mouseX, mouseY }) {
  // Spring-smoothed mouse offset per orb (based on depth factor)
  const springConfig = { stiffness: 50 + orb.depth * 300, damping: 25, mass: 1.2 }

  const x = useSpring(
    useMotionValue(0),
    springConfig
  )
  const y = useSpring(
    useMotionValue(0),
    springConfig
  )

  // Subscribe to raw mouse values and apply depth factor
  useEffect(() => {
    const unsubX = mouseX.on('change', (v) => x.set(v * orb.depth))
    const unsubY = mouseY.on('change', (v) => y.set(v * orb.depth))
    return () => { unsubX(); unsubY() }
  }, [mouseX, mouseY, x, y, orb.depth])

  // Float animation parameters (randomized per orb)
  const floatDuration  = 6 + orb.id * 0.8
  const floatDelay     = -(orb.id * 1.1)
  const scaleAmplitude = 0.08 + (orb.id % 5) * 0.02

  return (
    <motion.div
      style={{
        position: 'absolute',
        left:    `${orb.x}%`,
        top:     `${orb.y}%`,
        width:   orb.size,
        height:  orb.size,
        borderRadius: '50%',
        background: orb.color,
        filter: 'blur(70px)',
        opacity: orb.opacity,
        translateX: x,
        translateY: y,
        pointerEvents: 'none',
        willChange: 'transform',
      }}
      animate={{
        y: [0, -25, 0, 18, 0],
        scale: [1, 1 + scaleAmplitude, 1, 1 - scaleAmplitude * 0.5, 1],
      }}
      transition={{
        duration: floatDuration,
        delay: floatDelay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  )
}

/* ──────────────────────────────────────────────
   Animated Background Container
────────────────────────────────────────────── */
export default function AnimatedBackground() {
  const containerRef = useRef(null)

  // Raw motion values for mouse position (relative to viewport center)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Offset from center of screen, normalized to ~±500px
      mouseX.set(e.clientX - window.innerWidth / 2)
      mouseY.set(e.clientY - window.innerHeight / 2)
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [mouseX, mouseY])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {/* Subtle noise overlay */}
      <div
        className="absolute inset-0 opacity-[0.015] dark:opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* All orbs */}
      {ORBS.map(orb => (
        <Orb key={orb.id} orb={orb} mouseX={mouseX} mouseY={mouseY} />
      ))}
    </div>
  )
}
