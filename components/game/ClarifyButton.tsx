'use client'

import { motion } from 'framer-motion'

interface Props {
  tokensLeft: number
  used: boolean
  onUse: () => void
  buttonLabel: string
  usedLabel: string
}

export function ClarifyButton({ tokensLeft, used, onUse, buttonLabel, usedLabel }: Props) {
  if (tokensLeft === 0 && !used) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-center"
    >
      {used ? (
        <span className="text-sm text-ink/70 font-mono flex items-center gap-1.5">
          <span className="text-amber">◆</span>
          <span className="text-ink/70">{usedLabel}</span>
        </span>
      ) : (
        <button
          onClick={onUse}
          className="pixel-btn-amber flex items-center gap-2 px-4 py-2 bg-console text-amber text-sm font-pixel transition-all active:scale-95"
        >
          <span>◆</span>
          {buttonLabel}
          <span className="text-ink/60 opacity-80">x{tokensLeft}</span>
        </button>
      )}
    </motion.div>
  )
}
