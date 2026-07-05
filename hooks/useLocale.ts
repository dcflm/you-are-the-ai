'use client'

import { useState, useEffect } from 'react'
import type { Locale, Level } from '@/types/game'
import enLevels from '@/content/en/levels.json'
import deLevels from '@/content/de/levels.json'
import enUi from '@/content/en/ui.json'
import deUi from '@/content/de/ui.json'

export type UiContent = typeof enUi

export function useLocale() {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = localStorage.getItem('locale') as Locale | null
    if (saved === 'en' || saved === 'de') {
      setLocaleState(saved)
    } else {
      const lang = navigator.language.toLowerCase()
      if (lang.startsWith('de')) setLocaleState('de')
    }
  }, [])

  const setLocale = (l: Locale) => {
    setLocaleState(l)
    localStorage.setItem('locale', l)
  }

  const levels = (locale === 'de' ? deLevels : enLevels) as unknown as Level[]
  const ui = (locale === 'de' ? deUi : enUi) as unknown as UiContent

  return { locale, setLocale, levels, ui, mounted }
}
