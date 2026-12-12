import { useEffect } from 'react'

export function ThemeSync() {
  useEffect(() => {
    // Enforce the centralized light-canvas / dark-sidebar SaaS theme
    const root = document.documentElement
    root.classList.remove('dark')
  }, [])

  return null
}
