import { useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'

/**
 * Dark mode hook.
 * Toggles the 'dark' class on <html> and persists preference.
 *
 * @returns {[boolean, Function]} - [isDark, toggleDark]
 */
export function useDarkMode() {
  const [isDark, setIsDark] = useLocalStorage('uni-planner-dark', false)

  useEffect(() => {
    const root = window.document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [isDark])

  const toggleDark = () => setIsDark(prev => !prev)

  return [isDark, toggleDark]
}
