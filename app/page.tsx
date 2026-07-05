'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useMotionTemplate,
  type Variants,
} from 'framer-motion'
import { useLocale } from '@/hooks/useLocale'
import { MatrixRain } from '@/components/MatrixRain'
import { AsciiArt } from '@/components/AsciiArt'
import { IGPlaceholder } from '@/components/landing/IGPlaceholder'
import { TeamPhoto } from '@/components/landing/TeamPhoto'
import { GapPictograph } from '@/components/landing/GapPictograph'
import { RoundFlow } from '@/components/landing/RoundFlow'
import { ScoreSpectrum } from '@/components/landing/ScoreSpectrum'
import { landingCopy, IG_CLIP_URL, IG_CLIP_VIDEO } from '@/content/landing'
import { SCENES } from '@/lib/ascii'
import { AsciiBackdrop } from '@/components/landing/AsciiBackdrop'
import { ASCII_PHOTOS } from '@/lib/asciiPortraits'

const groupV: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } } }
const itemV = (reduce: boolean): Variants =>
  reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.25 } } }
    : { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } }

export default function LandingPage() {
  const { locale, setLocale, ui } = useLocale()
  const reduce = useReducedMotion() ?? false
  const copy = landingCopy[locale]
  const item = itemV(reduce)

  const scrollRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ container: scrollRef })

  const heroOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0])
  const heroY = useTransform(scrollYProgress, [0, 0.1], [0, -70])
  const heroBlurN = useTransform(scrollYProgress, [0, 0.1], [0, 4])
  const heroBlur = useMotionTemplate`blur(${heroBlurN}px)`
  const caretOpacity = useTransform(scrollYProgress, [0, 0.03], [1, 0])
  const dim = useTransform(scrollYProgress, [0, 0.15, 0.5, 0.85, 1], [0, 0.4, 0.45, 0.25, 0])

  // Auto-detect whatever photos exist in /public/team
  const [photos, setPhotos] = useState<string[]>([])
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
    fetch('/api/team-photos')
      .then(r => r.json())
      .then(d => Array.isArray(d.photos) && d.photos.length && setPhotos(d.photos))
      .catch(() => {})
  }, [])

  // each photo used exactly once across the page (undefined → slot renders nothing)
  const pic = (i: number) => photos[i] ?? ''

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    const s = scrollRef.current
    if (el && s) s.scrollTo({ top: el.offsetTop, behavior: reduce ? 'auto' : 'smooth' })
  }

  const toggleLocale = () => setLocale(locale === 'en' ? 'de' : 'en')

  return (
    <>
      {/* matrix rain bg */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <MatrixRain opacity={0.16} />
      </div>
      <motion.div className="fixed inset-0 z-0 bg-black pointer-events-none" style={{ opacity: reduce ? 0.2 : dim }} />

      {/* lang toggle */}
      <div className="fixed top-4 right-4 z-20">
        <button
          onClick={toggleLocale}
          className="px-3 py-1.5 text-sm font-pixel border-2 border-accent text-accent bg-console hover:bg-accent/10 transition-colors"
          style={{ boxShadow: '3px 3px 0 #006420' }}
        >
          {ui.common.langToggle}
        </button>
      </div>

      {/* scroll container */}
      <div
        ref={scrollRef}
        className="fixed inset-0 z-10 overflow-y-auto overflow-x-hidden chat-scroll text-ink"
        style={{ scrollBehavior: reduce ? 'auto' : 'smooth' }}
      >
        {/* ════════ HERO ════════ */}
        <section className="relative min-h-[100svh] flex flex-col items-center justify-center px-6 text-center overflow-hidden">
          <AsciiBackdrop art={ASCII_PHOTOS[0]} opacity={0.06} className="left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 hidden sm:block" />
          {pic(0) && (
            <div className="absolute top-14 right-6 w-56 2xl:w-64 hidden xl:block">
              <TeamPhoto src={pic(0)} index={1} rotate={5} still={reduce} />
            </div>
          )}
          {pic(1) && (
            <div className="absolute bottom-12 left-6 w-52 2xl:w-60 hidden xl:block">
              <TeamPhoto src={pic(1)} index={2} rotate={-6} still={reduce} />
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative z-10 mb-6"
          >
            <AsciiArt art={SCENES.robot} still />
          </motion.div>

          <motion.div style={{ opacity: heroOpacity, y: heroY, filter: heroBlur }} className="relative z-10 max-w-3xl w-full">
            <div className="font-pixel text-sm text-accent mb-7 flex items-center justify-center gap-2 neon-text">
              <span className="w-2.5 h-2.5 bg-accent animate-pulse" style={{ boxShadow: '0 0 8px #00ff41' }} />
              {copy.hero.boot}
            </div>

            <h1 className={`font-pixel text-accent leading-tight ${reduce ? 'neon-text' : 'glitch'}`} style={{ fontSize: 'clamp(36px, 9vw, 76px)', lineHeight: 1.3 }}>
              {copy.hero.headline1}
            </h1>
            <h1 className="font-pixel text-accent leading-tight mb-7 neon-text" style={{ fontSize: 'clamp(36px, 9vw, 76px)', lineHeight: 1.3 }}>
              {copy.hero.headline2}
            </h1>

            <p className="text-lg md:text-xl text-ink max-w-xl mx-auto mb-9 leading-relaxed font-mono">{copy.hero.subhead}</p>

            <div className="flex flex-col items-center gap-5">
              <Link href="/play" className="pixel-btn inline-block px-10 py-5 bg-console text-accent font-pixel text-base hover:bg-accent/10 transition-colors uppercase tracking-widest">
                {copy.hero.ctaPrimary} <span className="cursor-blink">_</span>
              </Link>
              <button onClick={() => scrollTo('how')} className="text-sm text-ink/80 hover:text-accent underline underline-offset-4 transition-colors font-mono">
                {copy.hero.ctaSecondary}
              </button>
            </div>
          </motion.div>

          <motion.div style={{ opacity: reduce ? 1 : caretOpacity }} className="absolute bottom-6 left-0 right-0 flex flex-col items-center gap-2 pointer-events-none">
            <span className="font-pixel text-accent/70" style={{ fontSize: '11px' }}>{copy.hero.scroll}</span>
            <motion.span animate={reduce ? undefined : { y: [0, 6, 0] }} transition={reduce ? undefined : { duration: 1.4, repeat: Infinity }} className="text-accent text-2xl">▾</motion.span>
          </motion.div>
        </section>

        {/* ════════ BEAT 01 — The gap ════════ */}
        <Beat
          id="gap" numeral="01" scrollRef={scrollRef} reduce={reduce}
          backdrop={ASCII_PHOTOS[1]} backdropSide="right"
          accents={[
            { src: pic(5), index: 6, cls: 'top-10 left-2 w-40 xl:w-72 2xl:w-80 hidden lg:block', rotate: -6 },
          ]}
        >
          <motion.div variants={groupV} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-12%' }} className="text-center">
            <motion.p variants={item} className="font-pixel text-accent/80 mb-5 tracking-widest" style={{ fontSize: '13px' }}>{copy.gap.label}</motion.p>
            <motion.h2 variants={item} className="font-pixel text-accent text-2xl md:text-3xl mb-4 leading-snug max-w-2xl mx-auto neon-text">{copy.gap.title}</motion.h2>

            <motion.div variants={item} className="font-pixel text-accent mt-10 mb-2 neon-text" style={{ fontSize: 'clamp(32px,8vw,60px)' }}>{copy.gap.bigNum}</motion.div>
            <motion.p variants={item} className="font-mono text-ink/80 mb-12 text-base uppercase tracking-widest">{copy.gap.bigLabel}</motion.p>

            <motion.div variants={item}><GapPictograph highlight={3} reduce={reduce} /></motion.div>
            <motion.p variants={item} className="font-mono text-ink mt-7 text-lg">
              <span className="font-pixel text-accent text-2xl neon-text">3</span> {copy.gap.smallLabel}
            </motion.p>
          </motion.div>
        </Beat>

        {/* ════════ BEAT 02 — How a round works ════════ */}
        <Beat
          id="how" numeral="02" scrollRef={scrollRef} reduce={reduce}
          accents={[
            { src: pic(2), index: 3, cls: 'bottom-10 right-2 w-40 xl:w-72 2xl:w-80 hidden lg:block', rotate: 6 },
          ]}
        >
          <motion.div variants={groupV} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-12%' }}>
            <div className="flex items-center justify-between gap-4 mb-10">
              <div>
                <motion.p variants={item} className="font-pixel text-accent/80 mb-4 tracking-widest" style={{ fontSize: '13px' }}>{copy.how.label}</motion.p>
                <motion.h2 variants={item} className="font-pixel text-accent text-2xl md:text-4xl neon-text">{copy.how.title}</motion.h2>
              </div>
              <div className="w-32 sm:w-44 shrink-0 hidden sm:block">
                <AsciiArt art={SCENES.typing} size="sm" still={reduce} />
              </div>
            </div>

            <motion.div variants={item} className="mb-8"><RoundFlow nodes={copy.how.nodes} reduce={reduce} /></motion.div>

            <div className="flex items-center gap-5">
              <div className="shrink-0"><AsciiArt art={SCENES.fine} size="sm" still={reduce} /></div>
              <motion.p variants={item} className="font-mono text-ink text-lg leading-relaxed">{copy.how.note}</motion.p>
            </div>
          </motion.div>
        </Beat>

        {/* ════════ BEAT 03 — Myths ════════ */}
        <Beat
          id="myths" numeral="03" scrollRef={scrollRef} reduce={reduce}
          backdrop={ASCII_PHOTOS[2]} backdropSide="left"
          accents={[
            { src: pic(6), index: 7, cls: 'top-10 left-2 w-40 xl:w-64 2xl:w-72 hidden xl:block', rotate: -6 },
          ]}
        >
          <motion.div variants={groupV} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-12%' }}>
            <motion.p variants={item} className="font-pixel text-accent/80 mb-4 tracking-widest" style={{ fontSize: '13px' }}>{copy.myths.label}</motion.p>
            <motion.h2 variants={item} className="font-pixel text-accent text-2xl md:text-4xl mb-9 neon-text">{copy.myths.title}</motion.h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {copy.myths.items.map((m, i) => (
                <motion.div key={m.myth} variants={item} className="bg-surface border-2 border-border p-4 flex items-start gap-3" style={{ boxShadow: '3px 3px 0 #122512' }}>
                  <span className="font-pixel text-red shrink-0 mt-0.5" style={{ fontSize: '13px' }}>✕</span>
                  <div>
                    <h3 className="font-pixel text-ink mb-2 leading-snug line-through decoration-red/70" style={{ fontSize: '12px' }}>{m.myth}</h3>
                    <p className="font-mono text-ink/75 leading-snug" style={{ fontSize: '14px' }}>{m.teaser}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="flex justify-center mt-9">
              <AsciiArt art={SCENES.drake} size="md" still={reduce} />
            </div>
          </motion.div>
        </Beat>

        {/* ════════ BEAT 04 — Score spectrum ════════ */}
        <Beat
          id="score" numeral="04" scrollRef={scrollRef} reduce={reduce}
          backdrop={ASCII_PHOTOS[3]} backdropSide="left"
          accents={[
            { src: pic(3), index: 4, cls: 'bottom-10 right-2 w-40 xl:w-72 2xl:w-80 hidden lg:block', rotate: 6 },
          ]}
        >
          <motion.div variants={groupV} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-12%' }} className="text-center">
            <motion.p variants={item} className="font-pixel text-accent/80 mb-4 tracking-widest" style={{ fontSize: '13px' }}>{copy.score.label}</motion.p>
            <motion.h2 variants={item} className="font-pixel text-accent text-2xl md:text-4xl mb-4 neon-text">{copy.score.title}</motion.h2>
            <motion.p variants={item} className="font-mono text-ink text-lg max-w-lg mx-auto mb-12">{copy.score.caption}</motion.p>

            <motion.div variants={item} className="mb-10"><ScoreSpectrum points={copy.score.points} reduce={reduce} /></motion.div>

            <motion.div variants={item} className="flex justify-center"><AsciiArt art={SCENES.mindBlown} size="md" still={reduce} /></motion.div>
          </motion.div>
        </Beat>

        {/* ════════ BEAT 05 — Street interviews ════════ */}
        <Beat
          id="social" numeral="05" scrollRef={scrollRef} reduce={reduce}
          backdrop={ASCII_PHOTOS[4]} backdropSide="right"
          accents={[
            { src: pic(7), index: 8, cls: 'top-1/2 -translate-y-1/2 left-3 w-44 xl:w-72 2xl:w-80 hidden lg:block', rotate: -7 },
            { src: pic(4), index: 5, cls: 'top-1/2 -translate-y-1/2 right-3 w-44 xl:w-72 2xl:w-80 hidden lg:block', rotate: 7 },
          ]}
        >
          <motion.div variants={groupV} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-12%' }} className="text-center">
            <motion.p variants={item} className="font-pixel text-accent/80 mb-4 tracking-widest" style={{ fontSize: '13px' }}>{copy.social.label}</motion.p>
            <motion.h2 variants={item} className="font-pixel text-accent text-2xl md:text-3xl mb-4 leading-snug neon-text">{copy.social.title}</motion.h2>
            <motion.p variants={item} className="font-mono text-ink text-lg max-w-md mx-auto mb-10">{copy.social.subcopy}</motion.p>

            <motion.div variants={item}>
              <IGPlaceholder captionBar={copy.social.captionBar} href={IG_CLIP_URL} videoSrc={IG_CLIP_VIDEO} comingSoonLabel="VIDEO_COMING_SOON" reduce={reduce} />
            </motion.div>

            <motion.a variants={item} href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="inline-block mt-7 text-base text-ink/80 hover:text-accent underline underline-offset-4 transition-colors font-mono">
              {copy.social.follow}
            </motion.a>
          </motion.div>
        </Beat>

        {/* ════════ FINALE ════════ */}
        <Beat
          id="exit" scrollRef={scrollRef} reduce={reduce}
          accents={[
            { src: pic(8), index: 9, cls: 'bottom-12 right-3 w-40 xl:w-72 2xl:w-80 hidden lg:block', rotate: 6 },
          ]}
        >
          <motion.div variants={groupV} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-12%' }} className="text-center w-full">
            <motion.p variants={item} className="font-pixel text-accent/80 mb-5 tracking-widest" style={{ fontSize: '13px' }}>{copy.finale.label}</motion.p>
            <motion.h2 variants={item} className={`font-pixel text-accent text-3xl md:text-5xl mb-9 leading-snug ${reduce ? 'neon-text' : 'glitch'}`}>{copy.finale.title}</motion.h2>

            <motion.div variants={item}>
              <Link href="/play" className="pixel-btn inline-block px-12 py-6 bg-console text-accent font-pixel text-lg hover:bg-accent/10 transition-colors uppercase tracking-widest" style={{ boxShadow: '5px 5px 0 #006420, 0 0 28px rgba(0,255,65,0.3)' }}>
                {copy.finale.cta}
              </Link>
            </motion.div>

            <motion.p variants={item} className="mt-6 font-mono text-ink/70" style={{ fontSize: '13px' }}>{copy.finale.fine}</motion.p>
          </motion.div>
        </Beat>

        {/* footer */}
        <footer className="relative z-10 px-6 py-12 border-t-2 border-border">
          <p className="font-mono text-ink/60 text-center mx-auto max-w-xl leading-relaxed" style={{ fontSize: '13px' }}>{copy.finale.footer}</p>
        </footer>
      </div>
    </>
  )
}

interface Accent {
  src: string
  index: number
  cls: string
  rotate: number
}

// ── Beat: full-height section with a faint parallax numeral + photo accents ────
function Beat({
  id, numeral, children, scrollRef, reduce, wide = false, accents = [], backdrop, backdropSide = 'right',
}: {
  id: string
  numeral?: string
  children: React.ReactNode
  scrollRef: React.RefObject<HTMLDivElement | null>
  reduce: boolean
  wide?: boolean
  accents?: Accent[]
  backdrop?: string
  backdropSide?: 'left' | 'right'
}) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ container: scrollRef, target: ref, offset: ['start end', 'end start'] })
  const numeralY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [90, -90])

  return (
    <section ref={ref} id={id} className="relative min-h-screen flex items-center px-6 py-24 overflow-hidden">
      {backdrop && (
        <AsciiBackdrop
          art={backdrop}
          opacity={0.07}
          className={`top-1/2 -translate-y-1/2 hidden md:block ${backdropSide === 'left' ? 'left-0' : 'right-0'}`}
        />
      )}
      {numeral && (
        <motion.span
          aria-hidden
          style={{ y: numeralY, fontSize: 'clamp(150px, 32vw, 360px)', color: '#0e1c0e', lineHeight: 1 }}
          className="font-pixel pointer-events-none select-none absolute right-2 md:right-10 top-1/2 -translate-y-1/2 z-0"
        >
          {numeral}
        </motion.span>
      )}

      {/* scattered photo accents */}
      {accents.map(a =>
        a.src ? (
          <div key={`${a.index}-${a.cls}`} className={`absolute z-[5] pointer-events-none ${a.cls}`}>
            <TeamPhoto src={a.src} index={a.index} rotate={a.rotate} still={reduce} />
          </div>
        ) : null
      )}

      <div className={`relative z-10 w-full mx-auto ${wide ? 'max-w-3xl' : 'max-w-2xl'}`}>{children}</div>
    </section>
  )
}
