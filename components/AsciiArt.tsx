'use client'

import { motion } from 'framer-motion'

interface Props {
  art: string
  caption?: string
  className?: string
  still?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const FONT: Record<NonNullable<Props['size']>, string> = {
  sm: 'clamp(18px, 5vw, 24px)',
  md: 'clamp(24px, 6vw, 34px)',
  lg: 'clamp(32px, 9vw, 48px)',
}

// A minimalist kaomoji face in a slim neon frame — license-free, terminal-styled.
export function AsciiArt({ art, caption, className = '', still = false, size = 'lg' }: Props) {
  return (
    <motion.div
      initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 6 }}
      whileInView={still ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, margin: '-12%' }}
      transition={still ? { duration: 0.3 } : { type: 'spring', bounce: 0.4, duration: 0.6 }}
      className={`inline-flex flex-col items-center ${className}`}
    >
      <div
        className="inline-flex items-center justify-center bg-surface border-2 border-accent px-6 py-4"
        style={{ boxShadow: '4px 4px 0 #006420, 0 0 16px rgba(0,255,65,0.15)' }}
      >
        <span
          aria-hidden
          className="text-accent font-mono whitespace-pre leading-none select-none"
          style={{ fontSize: FONT[size], textShadow: '0 0 8px rgba(0,255,65,0.45)' }}
        >
          {art}
        </span>
      </div>
      {caption && (
        <p className="mt-2.5 text-center font-mono text-ink/70 leading-relaxed" style={{ fontSize: '12px' }}>
          {caption}
        </p>
      )}
    </motion.div>
  )
}
