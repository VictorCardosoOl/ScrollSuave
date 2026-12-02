'use client'

import { useEffect } from 'react'

export type Theme = 'light'

export function useTheme() {
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark')
    root.style.colorScheme = 'light'
  }, [])

  return {
    theme: 'light' as Theme,
    resolved: 'light' as const,
    setTheme: () => {},
    toggle: () => {},
  }
}
