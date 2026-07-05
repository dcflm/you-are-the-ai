'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SatisfactionMeter } from './SatisfactionMeter'
import { MatrixRain } from '@/components/MatrixRain'
import type { Level } from '@/types/game'

interface UiDebrief {
  yourAnswer: string
  scoreLabel: string
  tryYourOwn: string
  gradeButton: string
  grading: string
  upgradeNotice: string
  nextLevel: string
  seeResults: string
  mythBust: string
}

interface Props {
  level: Level
  selectedAnswerId: string
  score: number
  clarifyUsed: boolean
  isLastLevel: boolean
  onNext: () => void
  onGrade: (text: string) => void
  aiGrading: boolean
  aiGrade: { score: number; feedback: string } | null
  freeText: string
  onFreeTextChange: (t: string) => void
  ui: UiDebrief
}

export function Debrief({
  level, selectedAnswerId, score, isLastLevel, onNext, onGrade,
  aiGrading, aiGrade, freeText, onFreeTextChange, ui,
}: Props) {
  const [showFreeText, setShowFreeText] = useState(false)
  const selectedAnswer = level.answers.find(a => a.id === selectedAnswerId)

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="absolute inset-0 bg-console overflow-hidden"
    >
      <MatrixRain opacity={0.06} />
      <div className="relative z-10 h-full overflow-y-auto chat-scroll flex flex-col">
      <div className="flex-1 px-5 pt-5 pb-4">

        {/* Terminal header */}
        <div className="mb-4 pb-3 border-b border-border">
          <p className="text-sm font-pixel text-accent/80">&gt; MISSION_DEBRIEF.exe</p>
        </div>

        {/* Score */}
        <div className="mb-5">
          <SatisfactionMeter score={score} label={ui.scoreLabel} />
        </div>

        {/* Selected answer */}
        {selectedAnswer && (
          <div className="mb-4 p-3 bg-surface border border-border text-base"
            style={{ borderLeft: '2px solid #00ff41' }}>
            <p className="text-sm text-ink/70 font-pixel mb-1.5">&gt; {ui.yourAnswer}</p>
            <p className="text-ink leading-relaxed italic opacity-90">
              &quot;{selectedAnswer.text}&quot;
            </p>
          </div>
        )}

        {/* Myth bust */}
        <div className="mb-4">
          <p className="text-sm text-ink/70 font-pixel mb-3">&gt; {ui.mythBust}</p>
          <h3 className="text-xl md:text-2xl font-pixel text-accent mb-3 leading-snug neon-text">
            {level.debrief.headline}
          </h3>
          <p className="text-base text-ink/80 leading-relaxed mb-3 font-mono">
            {level.debrief.explanation}
          </p>
          <div className="p-3 bg-accent/5 border border-accent/30 text-base text-accent/90 leading-relaxed font-mono"
            style={{ boxShadow: '0 0 10px rgba(0,255,65,0.08)' }}>
            {level.debrief.aiConnection}
          </div>
          <p className="mt-3 text-sm text-ink/70 leading-relaxed font-mono">
            💡 {level.debrief.tip}
          </p>
        </div>

        {/* Free text grading */}
        {!showFreeText && !aiGrade && (
          <button
            onClick={() => setShowFreeText(true)}
            className="text-sm text-ink/70 hover:text-accent underline underline-offset-2 transition-colors font-mono"
          >
            {ui.tryYourOwn.split('?')[0]}?
          </button>
        )}

        {showFreeText && !aiGrade && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3"
          >
            <p className="text-sm text-ink/70 mb-2 font-mono">{ui.tryYourOwn}</p>
            <textarea
              value={freeText}
              onChange={e => onFreeTextChange(e.target.value)}
              className="w-full bg-surface border border-border px-3.5 py-2.5 text-base text-ink resize-none focus:outline-none focus:border-accent transition-colors font-mono"
              rows={3}
              placeholder="> Write your response..."
            />
            <button
              onClick={() => onGrade(freeText)}
              disabled={!freeText.trim() || aiGrading}
              className="pixel-btn mt-2 w-full py-3 bg-console text-accent text-sm font-pixel disabled:opacity-30 hover:bg-accent/10 transition-colors"
            >
              {aiGrading ? ui.grading : `> ${ui.gradeButton}`}
            </button>
          </motion.div>
        )}

        {aiGrade && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-3 border bg-surface"
            style={{ borderColor: '#39ff14', boxShadow: '0 0 10px rgba(57,255,20,0.15)' }}
          >
            {aiGrade.score > score - 5 && (
              <p className="text-green text-sm font-pixel mb-2">
                &gt;&gt; {ui.upgradeNotice.replace('{score}', String(Math.max(score, aiGrade.score)))}
              </p>
            )}
            <p className="text-base text-ink font-mono">{aiGrade.feedback}</p>
          </motion.div>
        )}
      </div>

      {/* Next button */}
      <div className="sticky bottom-0 px-5 py-4 bg-console border-t border-border"
        style={{ boxShadow: '0 -4px 20px rgba(0,0,0,0.8)' }}>
        <button
          onClick={onNext}
          className="pixel-btn w-full py-3.5 bg-console text-accent font-pixel text-sm hover:bg-accent/10 transition-colors tracking-widest"
        >
          &gt; {isLastLevel ? ui.seeResults : ui.nextLevel}
        </button>
      </div>
      </div>
    </motion.div>
  )
}
