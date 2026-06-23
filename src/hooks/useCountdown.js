import { useState, useEffect, useRef } from 'react'

/**
 * Live countdown hook.
 * Updates every second. Returns zeroed object if date is past or invalid.
 *
 * @param {string|null} targetDate - ISO date string of the target moment
 * @returns {{ days: number, hours: number, minutes: number, seconds: number, isPast: boolean }}
 */
export function useCountdown(targetDate) {
  const calculate = () => {
    if (!targetDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true }

    const target = new Date(targetDate).getTime()
    const now = Date.now()
    const diff = target - now

    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true }

    const days    = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours   = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    return { days, hours, minutes, seconds, isPast: false }
  }

  const [countdown, setCountdown] = useState(calculate)
  const intervalRef = useRef(null)

  useEffect(() => {
    setCountdown(calculate())

    intervalRef.current = setInterval(() => {
      setCountdown(calculate())
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [targetDate])

  return countdown
}
