'use client'

import { motion } from 'framer-motion'

interface UiLevelIntro {
  youAre: string
  mythLabel: string
  clarifyInfo: string
  clarifyInfoPlural: string
  readyButton: string
}

interface Props {
  levelNumber: number
  myth: string
  subtitle: string
  clarifyTokens: number
  onReady: () => void
  ui: UiLevelIntro
  totalLevels: number
}

export function LevelIntro({ levelNumber, myth, subtitle, clarifyTokens, onReady, ui, totalLevels }: Props) {
  const tokenInfo = clarifyTokens === 1
    ? ui.clarifyInfo.replace('{n}', '1')
    : ui.clarifyInfoPlural.replace('{n}', String(clarifyTokens))

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Level counter */}
        <div className="font-pixel text-sm text-ink/70 mb-1">
          LEVEL_{levelNumber.toString().padStart(2, '0')} / {totalLevels.toString().padStart(2, '0')}
        </div>

        {/* Progress blocks */}
        <div className="flex gap-1 justify-center mb-6">
          {Array.from({ length: totalLevels }).map((_, i) => (
            <div
              key={i}
              className="h-2 w-6"
              style={{
                backgroundColor: i < levelNumber ? '#00ff41' : '#1e3a1e',
                boxShadow: i < levelNumber ? '0 0 4px #00ff41' : 'none',
              }}
            />
          ))}
        </div>

        {/* You are the AI badge */}
        <div className="mb-5 px-4 py-2.5 border border-accent/50 bg-accent/5 text-accent text-sm font-pixel"
          style={{ boxShadow: '0 0 12px rgba(0,255,65,0.15)' }}>
          &gt; {ui.youAre}
        </div>

        {/* Myth */}
        <p className="text-sm text-ink/70 font-pixel mb-2 tracking-wider">{ui.mythLabel}</p>
        <h2 className="text-2xl md:text-3xl font-pixel text-accent mb-4 leading-tight neon-text">
          &quot;{myth}&quot;
        </h2>
        <p className="text-base text-ink/80 mb-7 leading-relaxed font-mono">{subtitle}</p>

        {/* Token info */}
        <div className="mb-7 px-4 py-3 bg-surface border border-border text-sm text-ink/70 leading-relaxed font-mono"
          style={{ borderLeft: '2px solid #ffcc00' }}>
          <span className="text-amber">◆</span> {tokenInfo}
        </div>

        {/* Ready button */}
        <button
          onClick={onReady}
          className="pixel-btn w-full py-4 bg-console text-accent font-pixel text-sm hover:bg-accent/10 transition-colors uppercase tracking-widest"
        >
          &gt; {ui.readyButton} _
        </button>
      </motion.div>
    </div>
  )
}
