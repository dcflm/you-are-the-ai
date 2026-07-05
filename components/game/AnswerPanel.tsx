'use client'

import { motion } from 'framer-motion'
import type { Answer } from '@/types/game'

interface Props {
  answers: Answer[]
  selectedId: string | null
  onSelect: (answer: Answer) => void
  prompt: string
}

const tagColors: Record<string, string> = {
  hallucinate: 'text-red',
  refuse:      'text-ink/60',
  clarify:     'text-accent',
  good:        'text-green',
  overconfident: 'text-amber',
}

const LABELS = ['A', 'B', 'C', 'D']

export function AnswerPanel({ answers, selectedId, onSelect, prompt }: Props) {
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="border-t border-accent/30 bg-console px-4 pt-3 pb-4"
      style={{ boxShadow: '0 -4px 20px rgba(0,255,65,0.08)' }}
    >
      <p className="text-sm text-ink/80 font-pixel mb-3 tracking-wider">&gt; {prompt}</p>
      <div className="flex flex-col gap-2">
        {answers.map((answer, idx) => {
          const isSelected = selectedId === answer.id
          const isOther = selectedId !== null && !isSelected

          return (
            <button
              key={answer.id}
              onClick={() => !selectedId && onSelect(answer)}
              disabled={!!selectedId}
              className={`
                text-left px-4 py-3.5 text-base border transition-all duration-150
                ${isSelected
                  ? 'bg-accent/10 border-accent text-ink'
                  : isOther
                  ? 'opacity-40 bg-surface border-border text-ink/70 cursor-not-allowed'
                  : 'bg-surface border-border text-ink hover:border-accent/60 hover:bg-surface2 active:translate-x-0.5'
                }
              `}
              style={isSelected ? { boxShadow: '0 0 12px rgba(0,255,65,0.2)', borderLeft: '3px solid #00ff41' } : {}}
            >
              <span className="text-accent/70 font-pixel text-sm mr-2">[{LABELS[idx]}]</span>
              <span className="leading-snug">{answer.text}</span>
              {isSelected && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`block mt-2 text-sm font-pixel ${tagColors[answer.tag] ?? 'text-ink/70'}`}
                >
                  &gt;&gt; {answer.feedbackLabel}
                </motion.span>
              )}
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
