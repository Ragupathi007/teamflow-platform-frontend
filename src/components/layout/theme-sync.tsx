import { useEffect } from 'react'
import { useAppSelector } from '@/app/hooks'

export function ThemeSync() {
  const theme = useAppSelector((state) => state.ui.theme)

  useEffect(() => {
    const root = document.documentElement
    const media = window.matchMedia('(prefers-color-scheme: dark)')

    const applyTheme = () => {
      const resolvedDark =
        theme === 'dark' || (theme === 'system' && media.matches)
      root.classList.toggle('dark', resolvedDark)
    }

    applyTheme()
    media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [theme])

  return null
}
