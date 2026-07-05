'use client'

import type { Locale } from '@/types/game'

interface Props {
  locale: Locale
  onToggle: () => void
  label: string
}

export function LangSwitcher({ locale, onToggle, label }: Props) {
  return (
    <button
      onClick={onToggle}
      className="px-2.5 py-1.5 text-sm font-pixel border border-border text-ink/70 hover:text-accent hover:border-accent/50 transition-colors"
    >
      {label}
    </button>
  )
}
