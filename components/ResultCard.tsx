'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SatisfactionMeter } from './game/SatisfactionMeter'
import { generateShareCard } from '@/lib/shareCard'
import type { LevelResult, Archetype, Locale } from '@/types/game'

interface UiResults {
  title: string
  youScored: string
  accuracy: string
  shareHeadline: string
  shareButton: string
  shareText: string
  copied: string
  playAgain: string
  levelBreakdown: string
  followCta: string
  shareStoryButton: string
  challengeLine: string
  shareCaption: string
  storyHint: string
}

interface Props {
  results: LevelResult[]
  archetypes: Archetype[]
  onPlayAgain: () => void
  ui: UiResults
  tagLabels: Record<string, string>
  levelMyths: string[]
  locale: Locale
}

function getArchetype(pct: number, archetypes: Archetype[]): Archetype {
  return [...archetypes].reverse().find(a => pct >= a.minPct) ?? archetypes[0]
}

export function ResultCard({ results, archetypes, onPlayAgain, ui, tagLabels, levelMyths, locale }: Props) {
  const [copied, setCopied] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [storySaved, setStorySaved] = useState(false)

  const avgScore = results.length
    ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)
    : 0

  const archetype = getArchetype(avgScore, archetypes)
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : 'youaretheai.app'
  const shareText = ui.shareText.replace('{score}', String(avgScore)).replace('{url}', shareUrl)

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // noop
    }
  }

  const handleShareStory = async () => {
    if (sharing) return
    setSharing(true)
    try {
      const blob = await generateShareCard({
        score: avgScore,
        emoji: archetype.emoji,
        archetypeLabel: archetype.label,
        archetypeSubtitle: archetype.subtitle,
        title: ui.title,
        accuracyLabel: ui.accuracy,
        challengeLine: ui.challengeLine.replace('{score}', String(avgScore)),
        url: shareUrl,
      })
      const file = new File([blob], 'you-are-the-ai.png', { type: 'image/png' })
      const caption = ui.shareCaption.replace('{score}', String(avgScore)).replace('{url}', shareUrl)

      const nav = navigator as Navigator & { canShare?: (d?: ShareData) => boolean }
      if (nav.canShare?.({ files: [file] }) && nav.share) {
        try {
          await nav.share({ files: [file], text: caption })
        } catch (err) {
          // user cancelled the share sheet — not an error
          if ((err as Error)?.name !== 'AbortError') throw err
        }
      } else {
        // desktop / unsupported → download the image + copy the caption
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'you-are-the-ai.png'
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        try { await navigator.clipboard.writeText(caption) } catch { /* noop */ }
        setStorySaved(true)
        setTimeout(() => setStorySaved(false), 4000)
      }
    } catch {
      // noop — generation failed
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto chat-scroll flex flex-col items-center px-5 py-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md"
      >
        {/* Main result block */}
        <div className="border border-accent/50 bg-surface p-5 mb-5 text-center"
          style={{ boxShadow: '0 0 30px rgba(0,255,65,0.12)' }}>
          <p className="text-sm font-pixel text-ink/70 mb-3 tracking-widest">&gt; {ui.title}</p>
          <div className="text-6xl mb-3">{archetype.emoji}</div>
          <h2 className="text-lg md:text-xl font-pixel text-accent mb-2 neon-text leading-snug">{archetype.label}</h2>
          <p className="text-sm text-ink/80 mb-4 font-mono">{archetype.subtitle}</p>

          <div className="mb-4">
            <SatisfactionMeter score={avgScore} label={ui.accuracy} />
          </div>

          <p className="text-sm text-muted font-pixel">youaretheai.app</p>
        </div>

        {/* Level breakdown */}
        <div className="mb-5">
          <p className="text-sm text-ink/70 font-pixel mb-3">&gt; {ui.levelBreakdown}</p>
          <div className="flex flex-col gap-1.5">
            {results.map((r, i) => (
              <div key={r.levelId} className="flex items-center justify-between px-3 py-3 bg-surface border border-border">
                <div>
                  <p className="text-sm text-ink/60 font-pixel mb-0.5">LVL_{i + 1}</p>
                  <p className="text-sm text-ink font-mono">{levelMyths[i]}</p>
                  <p className="text-sm text-ink/60 mt-0.5 font-mono">{tagLabels[r.answerTag] ?? r.answerTag}</p>
                </div>
                <span
                  className="text-lg font-pixel"
                  style={{
                    color: r.score >= 75 ? '#39ff14' : r.score >= 45 ? '#ffcc00' : '#ff2d55',
                    textShadow: `0 0 8px ${r.score >= 75 ? '#39ff14' : r.score >= 45 ? '#ffcc00' : '#ff2d55'}66`,
                  }}
                >
                  {r.score}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Share */}
        <div className="mb-4">
          <p className="text-sm text-ink/70 mb-2 font-pixel">&gt; {ui.shareHeadline}</p>

          {/* Primary: share the 9:16 story image */}
          <button
            onClick={handleShareStory}
            disabled={sharing}
            className="pixel-btn w-full py-4 mb-2 bg-accent text-console font-pixel text-sm hover:brightness-110 transition-all disabled:opacity-60 tracking-wider"
            style={{ boxShadow: '0 0 18px rgba(0,255,65,0.35)' }}
          >
            {sharing ? '> generating…' : `> ${ui.shareStoryButton}`}
          </button>

          {storySaved && (
            <p className="text-xs text-green font-mono mb-2 text-center leading-relaxed">
              ✓ {ui.storyHint}
            </p>
          )}

          {/* Secondary: copy plain share text */}
          <button
            onClick={handleShare}
            className="w-full py-2.5 mb-2 text-ink/70 hover:text-accent text-sm font-mono underline underline-offset-2 transition-colors"
          >
            {copied ? `✓ ${ui.copied}` : ui.shareButton}
          </button>

          <button
            onClick={onPlayAgain}
            className="pixel-btn w-full py-3.5 bg-console text-accent font-pixel text-sm hover:bg-accent/10 transition-colors tracking-wider"
          >
            &gt; {ui.playAgain}
          </button>
        </div>

        <p className="text-sm text-center text-ink/60 font-mono">{ui.followCta}</p>
      </motion.div>
    </div>
  )
}
