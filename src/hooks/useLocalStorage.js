import { useState, useEffect } from 'react'

/**
 * Generic localStorage hook.
 * Reads initial value from localStorage and syncs on every change.
 *
 * @param {string} key - localStorage key
 * @param {*} initialValue - default value if key not found
 * @returns {[any, Function]} - [value, setValue]
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (err) {
      console.warn(`useLocalStorage: error reading key "${key}"`, err)
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue))
    } catch (err) {
      console.warn(`useLocalStorage: error writing key "${key}"`, err)
    }
  }, [key, storedValue])

  return [storedValue, setStoredValue]
}
