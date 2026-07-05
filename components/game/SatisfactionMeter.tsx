'use client'

import { motion } from 'framer-motion'

interface Props {
  score: number
  label: string
}

function getColor(score: number) {
  if (score >= 75) return '#39ff14'
  if (score >= 45) return '#ffcc00'
  return '#ff2d55'
}

export function SatisfactionMeter({ score, label }: Props) {
  const color = getColor(score)
  const blocks = 20
  const filledBlocks = Math.round((score / 100) * blocks)

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2 text-sm">
        <span className="text-ink/70 font-mono">{label}</span>
        <span className="font-pixel text-base" style={{ color, textShadow: `0 0 8px ${color}66` }}>
          {score}%
        </span>
      </div>
      <div className="flex gap-0.5 h-5">
        {Array.from({ length: blocks }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: i < filledBlocks ? 1 : 0.15 }}
            transition={{ duration: 0.05, delay: 0.3 + i * 0.03 }}
            className="flex-1 h-full"
            style={{
              backgroundColor: i < filledBlocks ? color : '#1e3a1e',
              boxShadow: i < filledBlocks ? `0 0 4px ${color}88` : 'none',
            }}
          />
        ))}
      </div>
    </div>
  )
}
