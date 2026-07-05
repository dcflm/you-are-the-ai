'use client'

import { motion } from 'framer-motion'

interface Props {
  from: 'user' | 'system' | 'ai'
  text: string
}

export function ChatBubble({ from, text }: Props) {
  if (from === 'system') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center text-sm text-amber font-mono px-4 py-2.5 mx-auto max-w-[85%] bg-amber/10 border border-amber/30"
        style={{ boxShadow: '0 0 10px rgba(255,204,0,0.12)' }}
      >
        {text}
      </motion.div>
    )
  }

  if (from === 'ai') {
    return (
      <motion.div
        initial={{ opacity: 0, x: 12, y: 4 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="flex items-end gap-2 max-w-[88%] ml-auto flex-row-reverse"
      >
        <div
          className="w-7 h-7 bg-accent/20 border border-accent/60 flex items-center justify-center shrink-0 mb-0.5 font-pixel text-accent"
          style={{ fontSize: '10px', boxShadow: '0 0 6px rgba(0,255,65,0.25)' }}
        >
          AI
        </div>
        <div
          className="bg-accent/10 border border-accent/40 px-4 py-2.5 text-base md:text-lg text-accent leading-relaxed"
          style={{ borderRight: '2px solid #00ff41' }}
        >
          {text}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -10, y: 4 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="flex items-end gap-2 max-w-[88%]"
    >
      <div
        className="w-7 h-7 bg-surface2 border border-accent/40 flex items-center justify-center text-sm shrink-0 mb-0.5 font-pixel"
        style={{ boxShadow: '0 0 6px rgba(0,255,65,0.15)' }}
      >
        ?
      </div>
      <div
        className="bg-surface2 border border-border px-4 py-2.5 text-base md:text-lg text-ink leading-relaxed"
        style={{ borderLeft: '2px solid #00ff41' }}
      >
        {text}
      </div>
    </motion.div>
  )
}

export function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 max-w-[88%]">
      <div
        className="w-7 h-7 bg-surface2 border border-accent/40 flex items-center justify-center text-sm shrink-0 mb-0.5 font-pixel"
        style={{ boxShadow: '0 0 6px rgba(0,255,65,0.15)' }}
      >
        ?
      </div>
      <div
        className="bg-surface2 border border-border px-4 py-3 flex gap-1.5 items-center"
        style={{ borderLeft: '2px solid #00ff41' }}
      >
        <span className="typing-dot w-1.5 h-1.5 bg-accent" />
        <span className="typing-dot w-1.5 h-1.5 bg-accent" />
        <span className="typing-dot w-1.5 h-1.5 bg-accent" />
      </div>
    </div>
  )
}
