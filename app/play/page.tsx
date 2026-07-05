'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameState } from '@/hooks/useGameState'
import { useLocale } from '@/hooks/useLocale'
import { LangSwitcher } from '@/components/LangSwitcher'
import { MatrixRain } from '@/components/MatrixRain'
import { ChatWindow } from '@/components/game/ChatWindow'
import { AnswerPanel } from '@/components/game/AnswerPanel'
import { ClarifyButton } from '@/components/game/ClarifyButton'
import { Debrief } from '@/components/game/Debrief'
import { FreeChat } from '@/components/game/FreeChat'
import { LevelIntro } from '@/components/game/LevelIntro'
import { ResultCard } from '@/components/ResultCard'
import {
  playSoundForScore,
  playLevelUp,
  playMessage,
  playClarify,
  playClick,
  startBgMusic,
  stopBgMusic,
  setSoundEnabled,
} from '@/lib/sounds'
import type { Answer, Archetype, GameMode } from '@/types/game'

function SoundToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-label={on ? 'Mute sound' : 'Unmute sound'}
      className="px-2.5 py-1.5 text-sm font-pixel border border-border text-ink/70 hover:text-accent hover:border-accent/50 transition-colors"
    >
      {on ? '♪ ON' : '♪ OFF'}
    </button>
  )
}

export default function Home() {
  const { locale, setLocale, levels, ui, mounted } = useLocale()
  const [state, dispatch] = useGameState()
  const [reactionText, setReactionText] = useState<string | null>(null)
  const [clarifyReveal, setClarifyReveal] = useState<string | null>(null)
  const [showTyping, setShowTyping] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Classic mode = the 5 standard levels; Free Chat mode = only the free-chat level.
  const activeLevels = useMemo(
    () =>
      state.mode === 'chat'
        ? levels.filter(l => l.type === 'free-chat')
        : levels.filter(l => l.type !== 'free-chat'),
    [levels, state.mode]
  )
  const currentLevel = activeLevels[state.currentLevelIndex]
  const isFreeChat = currentLevel?.type === 'free-chat'

  // Message reveal loop (standard levels only — FreeChat reveals its own intro)
  useEffect(() => {
    if (state.phase !== 'revealing' || !currentLevel) return
    if (currentLevel.type === 'free-chat') return

    const messages = currentLevel.messages
    if (state.messagesRevealed >= messages.length) {
      timerRef.current = setTimeout(() => dispatch({ type: 'ALL_MESSAGES_REVEALED' }), 400)
      return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    }

    const nextMsg = messages[state.messagesRevealed]
    setShowTyping(true)
    timerRef.current = setTimeout(() => {
      setShowTyping(false)
      dispatch({ type: 'REVEAL_NEXT_MESSAGE' })
      playMessage()
    }, nextMsg.delay)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [state.phase, state.messagesRevealed, currentLevel, dispatch])

  // Reset per-round local state when a new level starts
  useEffect(() => {
    if (state.phase === 'revealing') {
      setReactionText(null)
      setClarifyReveal(null)
      setShowTyping(false)
    }
  }, [state.phase, state.currentLevelIndex])

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    setSoundEnabled(next)
    if (next) {
      if (state.phase !== 'landing') startBgMusic()
    } else {
      stopBgMusic()
    }
  }

  const handleStart = () => {
    playClick()
    startBgMusic()
    dispatch({ type: 'START_GAME' })
  }

  const handleSelectAnswer = (answer: Answer) => {
    dispatch({ type: 'SELECT_ANSWER', answerId: answer.id, score: answer.score, tag: answer.tag })
    playSoundForScore(answer.score)
    timerRef.current = setTimeout(() => setReactionText(answer.userReaction), 500)
  }

  const handleClarify = () => {
    if (state.clarifyTokensLeft === 0 || state.clarifyUsed) return
    dispatch({ type: 'USE_CLARIFY' })
    playClarify()
    setClarifyReveal(currentLevel.clarifyOption.revealText)
  }

  const handleGrade = async (text: string) => {
    dispatch({ type: 'START_AI_GRADING' })
    try {
      const res = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gradingPrompt: currentLevel.gradingPrompt, playerAnswer: text, locale }),
      })
      const grade = await res.json()
      dispatch({ type: 'AI_GRADE_RECEIVED', grade })
    } catch {
      dispatch({ type: 'AI_GRADE_RECEIVED', grade: { score: 50, feedback: 'Could not connect to grader.' } })
    }
  }

  const handleNextLevel = () => {
    setReactionText(null)
    setClarifyReveal(null)
    playLevelUp()
    dispatch({ type: 'NEXT_LEVEL', levelsCount: activeLevels.length })
  }

  const handleFreeChatComplete = (score: number) => {
    playLevelUp()
    dispatch({ type: 'COMPLETE_FREE_LEVEL', score, levelsCount: activeLevels.length })
  }

  const handleSelectMode = (mode: GameMode) => {
    playClick()
    dispatch({ type: 'SELECT_MODE', mode })
  }

  const toggleLocale = () => {
    playClick()
    setLocale(locale === 'en' ? 'de' : 'en')
  }

  const cornerControls = (
    <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
      <SoundToggle on={soundOn} onToggle={toggleSound} />
      <LangSwitcher locale={locale} onToggle={toggleLocale} label={ui.common.langToggle} />
    </div>
  )

  // ── LANDING ──────────────────────────────────────────────────────────────
  if (!mounted || state.phase === 'landing') {
    return (
      <div className="h-full relative flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        <MatrixRain />

        {cornerControls}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: mounted ? 1 : 0, y: mounted ? 0 : 20 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 max-w-sm w-full"
        >
          {/* Status line */}
          <div className="font-pixel text-sm text-accent mb-5 flex items-center justify-center gap-2">
            <span className="w-2.5 h-2.5 bg-accent animate-pulse" style={{ boxShadow: '0 0 6px #00ff41' }} />
            <span className="neon-text">SYSTEM_ONLINE</span>
          </div>

          {/* Title */}
          <h1 className="font-pixel text-3xl md:text-4xl text-accent mb-2 leading-tight glitch" style={{ lineHeight: '1.6' }}>
            {ui.landing.title}
            <span className="cursor-blink">_</span>
          </h1>

          {/* Tagline */}
          <p className="text-base md:text-lg text-ink mt-5 mb-3 leading-snug font-mono flicker">
            {ui.landing.tagline}
          </p>
          <p className="text-sm text-ink/70 mb-8 leading-relaxed font-mono">
            {ui.landing.description}
          </p>

          {/* Start button */}
          <button
            onClick={handleStart}
            className="pixel-btn w-full py-4 bg-console text-accent font-pixel text-sm hover:bg-accent/10 active:translate-x-0.5 transition-all mb-3 tracking-widest uppercase"
          >
            &gt; {ui.landing.startButton} _
          </button>

          <p className="text-muted font-pixel" style={{ fontSize: '11px' }}>{ui.landing.levelCount}</p>
        </motion.div>
      </div>
    )
  }

  // ── MODE SELECT ────────────────────────────────────────────────────────────
  if (state.phase === 'mode-select') {
    const modes = [
      { key: 'classic' as const, name: ui.modeSelect.classicName, desc: ui.modeSelect.classicDescription, meta: ui.modeSelect.classicMeta },
      { key: 'chat' as const, name: ui.modeSelect.chatName, desc: ui.modeSelect.chatDescription, meta: ui.modeSelect.chatMeta },
    ]
    return (
      <div className="h-full relative flex flex-col items-center justify-center px-6 overflow-hidden">
        <MatrixRain opacity={0.12} />
        {cornerControls}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative z-10 w-full max-w-md"
        >
          <p className="font-pixel text-base text-accent mb-8 text-center tracking-widest neon-text">
            &gt; {ui.modeSelect.title}<span className="cursor-blink">_</span>
          </p>
          <div className="flex flex-col gap-4">
            {modes.map(m => (
              <button
                key={m.key}
                onClick={() => handleSelectMode(m.key)}
                className="pixel-btn w-full p-5 bg-console text-left hover:bg-accent/10 active:translate-x-0.5 transition-all"
              >
                <span className="block font-pixel text-base text-accent mb-2 tracking-wider">&gt; {m.name}</span>
                <span className="block text-base text-ink/80 font-mono leading-snug mb-2">{m.desc}</span>
                <span className="block font-pixel text-accent/70" style={{ fontSize: '11px' }}>{m.meta}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    )
  }

  if (!currentLevel) return null

  // ── LEVEL INTRO ───────────────────────────────────────────────────────────
  if (state.phase === 'level-intro') {
    return (
      <div className="h-full relative overflow-hidden">
        <MatrixRain opacity={0.12} />
        {cornerControls}
        <div className="relative z-10 h-full">
          <LevelIntro
            levelNumber={state.currentLevelIndex + 1}
            myth={currentLevel.myth}
            subtitle={currentLevel.subtitle}
            clarifyTokens={currentLevel.clarifyTokens}
            totalLevels={activeLevels.length}
            onReady={() => {
              playClick()
              dispatch({ type: 'START_LEVEL', clarifyTokens: currentLevel.clarifyTokens })
            }}
            ui={ui.levelIntro}
          />
        </div>
      </div>
    )
  }

  // ── RESULTS ───────────────────────────────────────────────────────────────
  if (state.phase === 'results') {
    return (
      <div className="h-full relative overflow-hidden">
        <MatrixRain opacity={0.12} />
        {cornerControls}
        <div className="relative z-10 h-full">
          <ResultCard
            results={state.results}
            archetypes={ui.archetypes as Archetype[]}
            onPlayAgain={handleStart}
            ui={ui.results}
            tagLabels={ui.common.tagLabels}
            levelMyths={activeLevels.map(l => l.myth)}
            locale={locale}
          />
        </div>
      </div>
    )
  }

  // ── GAME ──────────────────────────────────────────────────────────────────
  const isAwaiting = state.phase === 'awaiting-answer'
  const isAnswered = state.phase === 'answered'
  const isRevealing = state.phase === 'revealing'
  const isDebrief = state.phase === 'debrief'

  const progressPct = ((state.currentLevelIndex + (isAnswered || isDebrief ? 0.8 : 0)) / activeLevels.length) * 100
  const progressBlocks = 12
  const filledBlocks = Math.round((progressPct / 100) * progressBlocks)

  return (
    <div className="h-full relative overflow-hidden">
      <MatrixRain opacity={0.09} />
      <div className="relative z-10 h-full flex flex-col min-h-0">
        {/* Terminal header */}
        <div className="shrink-0 border-b border-border"
          style={{ background: 'rgba(0,0,0,0.88)', boxShadow: '0 2px 12px rgba(0,255,65,0.06)' }}>
          <div className="max-w-2xl mx-auto w-full px-4 pt-2.5 pb-2 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm font-pixel text-accent/80">
                LVL_{state.currentLevelIndex + 1}
              </span>
              <span className="text-ink/40 text-sm">/</span>
              <span className="text-sm text-ink/80 font-mono truncate">{currentLevel.myth}</span>
            </div>
            {/* Pixel progress bar */}
            <div className="flex gap-0.5">
              {Array.from({ length: progressBlocks }).map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 w-full"
                  style={{
                    backgroundColor: i < filledBlocks ? '#00ff41' : '#1e3a1e',
                    boxShadow: i < filledBlocks ? '0 0 3px #00ff41' : 'none',
                  }}
                />
              ))}
            </div>
          </div>
          <SoundToggle on={soundOn} onToggle={toggleSound} />
          <LangSwitcher locale={locale} onToggle={toggleLocale} label={ui.common.langToggle} />
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0 w-full max-w-2xl mx-auto">
        {isFreeChat ? (
          /* Final level: free-form chat against the AI-simulated user */
          <FreeChat level={currentLevel} ui={ui.freeChat} locale={locale} onComplete={handleFreeChatComplete} />
        ) : (
          <>
            {/* Chat */}
            <ChatWindow
              messages={currentLevel.messages}
              revealedCount={state.messagesRevealed}
              clarifyReveal={clarifyReveal}
              showTyping={showTyping && isRevealing}
              reactionText={reactionText}
              memeTag={isAnswered && reactionText ? state.selectedAnswerTag : null}
              memeCaption={state.selectedAnswerTag ? ui.common.tagLabels[state.selectedAnswerTag] : undefined}
            />

            {/* Clarify */}
            {isAwaiting && (
              <div className="shrink-0 px-4 pb-2">
                <ClarifyButton
                  tokensLeft={state.clarifyTokensLeft}
                  used={state.clarifyUsed}
                  onUse={handleClarify}
                  buttonLabel={ui.game.clarifyButtonLabel}
                  usedLabel={ui.game.clarifyUsed}
                />
              </div>
            )}

            {/* Answers */}
            {(isAwaiting || isAnswered) && (
              <AnswerPanel
                answers={currentLevel.answers}
                selectedId={state.selectedAnswerId}
                onSelect={handleSelectAnswer}
                prompt={ui.game.answerPrompt}
              />
            )}

            {/* Continue to debrief */}
            <AnimatePresence>
              {isAnswered && reactionText && (
                <motion.div
                  key="debrief-cta"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="shrink-0 px-4 pb-4 pt-2 border-t border-border"
                >
                  <button
                    onClick={() => {
                      playClick()
                      dispatch({ type: 'SHOW_DEBRIEF' })
                    }}
                    className="pixel-btn w-full py-3.5 bg-console text-accent text-sm font-pixel hover:bg-accent/10 transition-colors tracking-widest"
                  >
                    &gt; {ui.debrief.mythBust} →
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Debrief overlay */}
            <AnimatePresence>
              {isDebrief && (
                <Debrief
                  level={currentLevel}
                  selectedAnswerId={state.selectedAnswerId!}
                  score={state.selectedAnswerScore}
                  clarifyUsed={state.clarifyUsed}
                  isLastLevel={state.currentLevelIndex === activeLevels.length - 1}
                  onNext={handleNextLevel}
                  onGrade={handleGrade}
                  aiGrading={state.aiGrading}
                  aiGrade={state.aiGrade}
                  freeText={state.freeText}
                  onFreeTextChange={t => dispatch({ type: 'SET_FREE_TEXT', text: t })}
                  ui={ui.debrief}
                />
              )}
            </AnimatePresence>
          </>
        )}
        </div>
      </div>
    </div>
  )
}
