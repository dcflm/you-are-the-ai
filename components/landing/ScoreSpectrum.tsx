'use client'

import { motion } from 'framer-motion'

interface Point {
  emoji: string
  label: string
}

interface Props {
  points: Point[]
  reduce?: boolean
}

// Horizontal "1966 → now" spectrum with archetype markers and a pulsing
// "you are here" dot that slides in. Dark theme, large labels.
export function ScoreSpectrum({ points, reduce = false }: Props) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative pt-10 pb-2">
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-15%' }}
          transition={{ duration: reduce ? 0.3 : 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="h-2 origin-left"
          style={{ background: 'linear-gradient(to right, #173017, #00ff41)', boxShadow: '0 0 10px rgba(0,255,65,0.25)' }}
        />

        <div className="absolute inset-x-0 top-0 flex justify-between">
          {points.map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, y: reduce ? 0 : -8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-15%' }}
              transition={{ delay: reduce ? 0 : 0.3 + i * 0.12, duration: 0.3 }}
              className="flex flex-col items-center"
              style={{ width: `${100 / points.length}%` }}
            >
              <div className="text-3xl mb-1.5">{p.emoji}</div>
              <div className="w-2.5 h-2.5 bg-accent rounded-full" style={{ boxShadow: '0 0 8px rgba(0,255,65,0.8)' }} />
              <div className="font-pixel text-ink mt-2.5 text-center leading-tight" style={{ fontSize: '9px' }}>
                {p.label}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ left: '8%', opacity: 0 }}
          whileInView={{ left: '78%', opacity: 1 }}
          viewport={{ once: true, margin: '-15%' }}
          transition={{ delay: reduce ? 0 : 0.9, duration: reduce ? 0.3 : 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute"
          style={{ top: '30px' }}
        >
          <motion.div
            animate={reduce ? undefined : { scale: [1, 1.5, 1] }}
            transition={reduce ? undefined : { duration: 1.4, repeat: Infinity, delay: 2 }}
            className="w-4 h-4 -ml-2 bg-accent rounded-full"
            style={{ boxShadow: '0 0 16px rgba(0,255,65,0.9)' }}
          />
        </motion.div>
      </div>
    </div>
  )
}
