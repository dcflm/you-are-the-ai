'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChatBubble, TypingIndicator } from './ChatBubble'
import { SatisfactionMeter } from './SatisfactionMeter'
import { MemeReaction } from './MemeReaction'
import { MatrixRain } from '@/components/MatrixRain'
import { playClick, playMessage, playWin, playSoundForScore } from '@/lib/sounds'
import type { Level, FreeChatExchange, Locale, AnswerTag } from '@/types/game'

interface UiFreeChat {
  inputPlaceholder: string
  sendButton: string
  giveUp: string
  thinking: string
  grading: string
  satisfactionLabel: string
  continueButton: string
  mythBust: string
  exchangeLabel: string
  exchangesLabel: string
  satisfiedMessage: string
  giveUpConfirm: string
}

interface Props {
  level: Level
  ui: UiFreeChat
  locale: Locale
  onComplete: (score: number) => void
}

interface LogEntry {
  id: string
  from: 'user' | 'ai'
  text: string
}

const SATISFIED_AT = 85
const MAX_EXCHANGES = 8

function satisfactionColor(score: number) {
  if (score >= 75) return '#39ff14'
  if (score >= 45) return '#ffcc00'
  return '#ff2d55'
}

export function FreeChat({ level, ui, locale, onComplete }: Props) {
  const [introCount, setIntroCount] = useState(0)
  const [introTyping, setIntroTyping] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  const [log, setLog] = useState<LogEntry[]>([])
  const [exchanges, setExchanges] = useState<FreeChatExchange[]>([])
  const [input, setInput] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [satisfaction, setSatisfaction] = useState<number | null>(null)
  const [finishing, setFinishing] = useState(false)
  const [final, setFinal] = useState<{ score: number; feedback: string } | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reveal the scripted intro messages one by one, then open the input
  useEffect(() => {
    const msgs = level.messages
    if (introCount >= msgs.length) {
      setIntroDone(true)
      return
    }
    setIntroTyping(true)
    const t = setTimeout(() => {
      setIntroTyping(false)
      const msg = msgs[introCount]
      setLog(l => [...l, { id: msg.id, from: 'user', text: msg.text }])
      playMessage()
      setIntroCount(c => c + 1)
    }, msgs[introCount].delay)
    return () => clearTimeout(t)
  }, [introCount, level.messages])

  useEffect(() => {
    if (introDone && !waiting && !final) inputRef.current?.focus()
  }, [introDone, waiting, final])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [log, waiting, introTyping])

  const satisfied = (satisfaction ?? 0) >= SATISFIED_AT

  const finish = async (xs: FreeChatExchange[]) => {
    setFinishing(true)
    const transcript = xs.length
      ? xs
          .map(
            (e, i) =>
              `Exchange ${i + 1}:\nAI (player): "${e.playerText}"\nUser: "${e.userReaction}" (satisfaction: ${e.score}/100)`
          )
          .join('\n\n')
      : '(The player gave up without sending a single message.)'
    try {
      const res = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gradingPrompt: (level.gradingPrompt || '').replace('{CONVERSATION}', transcript),
          playerAnswer: transcript,
          locale,
        }),
      })
      const grade = await res.json()
      const score = Math.min(100, Math.max(0, Math.round(Number(grade.score) || 0)))
      setFinal({ score, feedback: String(grade.feedback ?? '') })
      playSoundForScore(score)
    } catch {
      const fallback = xs.length
        ? Math.round(xs.reduce((s, e) => s + e.score, 0) / xs.length)
        : 0
      setFinal({ score: fallback, feedback: 'Could not analyze the conversation.' })
    } finally {
      setFinishing(false)
    }
  }

  const send = async () => {
    const text = input.trim()
    if (!text || waiting || finishing || final || !introDone) return
    playClick()
    setInput('')
    setLog(l => [...l, { id: `p${l.length}`, from: 'ai', text }])
    setWaiting(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona: level.persona,
          hiddenContext: level.hiddenContext,
          exchanges,
          playerMessage: text,
          locale,
        }),
      })
      const data = await res.json()
      const reaction = String(data.reaction ?? '...')
      const score = Math.min(100, Math.max(0, Math.round(Number(data.score) || 0)))
      setLog(l => [...l, { id: `r${l.length}`, from: 'user', text: reaction }])
      playMessage()
      setSatisfaction(score)
      const next = [...exchanges, { playerText: text, userReaction: reaction, score }]
      setExchanges(next)
      if (score >= SATISFIED_AT) playWin()
      setWaiting(false)
      if (next.length >= MAX_EXCHANGES) void finish(next)
    } catch {
      setLog(l => [...l, { id: `r${l.length}`, from: 'user', text: '...' }])
      setWaiting(false)
    }
  }

  const handleGiveUp = () => {
    if (waiting || finishing || final) return
    playClick()
    if (window.confirm(ui.giveUpConfirm)) void finish(exchanges)
  }

  const handleWrapUp = () => {
    if (waiting || finishing || final) return
    playClick()
    void finish(exchanges)
  }

  const exchangeCount = exchanges.length
  const exchangeWord = exchangeCount === 1 ? ui.exchangeLabel : ui.exchangesLabel

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      {/* Chat log */}
      <div
        className="flex-1 overflow-y-auto chat-scroll px-4 py-4 flex flex-col gap-3"
        style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(10,15,10,0.82) 100%)' }}
      >
        {log.map(entry => (
          <ChatBubble key={entry.id} from={entry.from} text={entry.text} />
        ))}
        {(introTyping || waiting) && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Status strip: satisfaction + exchange counter */}
      {satisfaction !== null && !final && (
        <div className="shrink-0 px-4 py-2 border-t border-border bg-console/90 flex items-center gap-3">
          <span className="text-sm text-ink/70 font-mono shrink-0">{ui.satisfactionLabel}</span>
          <div className="flex-1 h-3 flex gap-0.5">
            {Array.from({ length: 12 }).map((_, i) => {
              const filled = i < Math.round((satisfaction / 100) * 12)
              const color = satisfactionColor(satisfaction)
              return (
                <div
                  key={i}
                  className="flex-1 h-full"
                  style={{
                    backgroundColor: filled ? color : '#1e3a1e',
                    boxShadow: filled ? `0 0 3px ${color}88` : 'none',
                  }}
                />
              )
            })}
          </div>
          <span
            className="text-sm font-pixel shrink-0"
            style={{ color: satisfactionColor(satisfaction) }}
          >
            {satisfaction}%
          </span>
          <span className="text-sm text-ink/60 font-mono shrink-0">
            {exchangeCount} {exchangeWord}
          </span>
        </div>
      )}

      {/* Satisfied banner */}
      <AnimatePresence>
        {satisfied && !final && !finishing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="shrink-0 px-4 py-2 bg-accent/10 border-t border-accent/40 flex items-center gap-3"
          >
            <p className="flex-1 text-sm text-accent font-mono leading-snug">✓ {ui.satisfiedMessage}</p>
            <button
              onClick={handleWrapUp}
              className="pixel-btn shrink-0 px-3 py-2 bg-console text-accent font-pixel hover:bg-accent/10 transition-colors"
              style={{ fontSize: '10px' }}
            >
              {ui.continueButton}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input bar */}
      {!final && (
        <div className="shrink-0 px-4 pt-2 pb-3 border-t border-border bg-console/95">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') void send()
              }}
              disabled={!introDone || waiting || finishing}
              placeholder={introDone ? ui.inputPlaceholder : '...'}
              maxLength={400}
              className="flex-1 bg-surface border border-border px-3.5 py-3 text-base text-ink font-mono focus:outline-none focus:border-accent transition-colors disabled:opacity-40"
            />
            <button
              onClick={() => void send()}
              disabled={!input.trim() || !introDone || waiting || finishing}
              className="pixel-btn shrink-0 px-4 bg-console text-accent text-sm font-pixel disabled:opacity-30 hover:bg-accent/10 transition-colors"
            >
              {ui.sendButton}
            </button>
          </div>
          <div className="flex justify-end mt-2">
            <button
              onClick={handleGiveUp}
              disabled={waiting || finishing}
              className="text-sm text-ink/60 hover:text-amber font-mono underline underline-offset-2 transition-colors disabled:opacity-30"
            >
              {ui.giveUp}
            </button>
          </div>
        </div>
      )}

      {/* Grading overlay */}
      <AnimatePresence>
        {finishing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 bg-console/90 flex items-center justify-center"
          >
            <p className="font-pixel text-sm text-accent animate-pulse">
              &gt; {ui.grading}
              <span className="cursor-blink">_</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final analysis overlay */}
      <AnimatePresence>
        {final && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-30 bg-console overflow-hidden"
          >
            <MatrixRain opacity={0.06} />
            <div className="relative z-10 h-full overflow-y-auto chat-scroll flex flex-col">
              <div className="flex-1 px-5 pt-5 pb-4">
                <div className="mb-4 pb-3 border-b border-border">
                  <p className="text-sm font-pixel text-accent/80">&gt; CONVERSATION_ANALYSIS.exe</p>
                </div>

                <div className="mb-5">
                  <SatisfactionMeter score={final.score} label={ui.satisfactionLabel} />
                </div>

                <div className="mb-5">
                  <MemeReaction
                    tag={(final.score >= 75 ? 'good' : final.score >= 40 ? 'clarify' : 'refuse') as AnswerTag}
                  />
                </div>

                {final.feedback && (
                  <div
                    className="mb-4 p-3 bg-surface border border-border text-base text-ink font-mono leading-relaxed"
                    style={{ borderLeft: '2px solid #ffcc00' }}
                  >
                    {final.feedback}
                  </div>
                )}

                <div className="mb-4">
                  <p className="text-sm text-ink/70 font-pixel mb-3">&gt; {ui.mythBust}</p>
                  <h3 className="text-xl md:text-2xl font-pixel text-accent mb-3 leading-snug neon-text">
                    {level.debrief.headline}
                  </h3>
                  <p className="text-base text-ink/80 leading-relaxed mb-3 font-mono">
                    {level.debrief.explanation}
                  </p>
                  <div
                    className="p-3 bg-accent/5 border border-accent/30 text-base text-accent/90 leading-relaxed font-mono"
                    style={{ boxShadow: '0 0 10px rgba(0,255,65,0.08)' }}
                  >
                    {level.debrief.aiConnection}
                  </div>
                  <p className="mt-3 text-sm text-ink/70 leading-relaxed font-mono">
                    💡 {level.debrief.tip}
                  </p>
                </div>
              </div>

              <div
                className="sticky bottom-0 px-5 py-4 bg-console border-t border-border"
                style={{ boxShadow: '0 -4px 20px rgba(0,0,0,0.8)' }}
              >
                <button
                  onClick={() => {
                    playClick()
                    onComplete(final.score)
                  }}
                  className="pixel-btn w-full py-3.5 bg-console text-accent font-pixel text-sm hover:bg-accent/10 transition-colors tracking-widest"
                >
                  &gt; {ui.continueButton}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
