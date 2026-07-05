'use client'

import { motion } from 'framer-motion'

interface Props {
  highlight?: number
  total?: number
  reduce?: boolean
}

// 100 squares; `highlight` of them glow green = "N in 100 understand it".
export function GapPictograph({ highlight = 3, total = 100, reduce = false }: Props) {
  const cols = 10
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12%' }}
      variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.012 } } }}
      className="grid gap-2 mx-auto"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: 460 }}
    >
      {Array.from({ length: total }).map((_, i) => {
        const on = i < highlight
        return (
          <motion.div
            key={i}
            variants={{ hidden: { opacity: 0, scale: 0.4 }, show: { opacity: 1, scale: 1, transition: { duration: 0.25 } } }}
            className="aspect-square"
            style={{ backgroundColor: on ? '#00ff41' : '#173017', boxShadow: on ? '0 0 12px rgba(0,255,65,0.7)' : 'none' }}
          />
        )
      })}
    </motion.div>
  )
}
