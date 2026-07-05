'use client'

import { motion } from 'framer-motion'

interface Node {
  icon: string
  title: string
}

interface Props {
  nodes: Node[]
  reduce?: boolean
}

// Animated left-to-right flow of one round, with a live satisfaction meter on
// the 3rd node. Stacks vertically on mobile. Dark theme, large & legible.
export function RoundFlow({ nodes, reduce = false }: Props) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-15%' }}
      variants={{ show: { transition: { staggerChildren: reduce ? 0.05 : 0.25 } } }}
      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-0"
    >
      {nodes.map((node, i) => (
        <div key={node.title} className="flex flex-col sm:flex-row items-center flex-1">
          <motion.div
            variants={{
              hidden: { opacity: 0, y: reduce ? 0 : 16, scale: reduce ? 1 : 0.9 },
              show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4 } },
            }}
            className="flex-1 w-full bg-surface border-2 border-accent/70 p-5 text-center"
            style={{ boxShadow: '4px 4px 0 #006420' }}
          >
            <div className="text-4xl mb-3">{node.icon}</div>
            <div className="font-pixel text-accent leading-snug" style={{ fontSize: '11px' }}>
              {node.title}
            </div>
            {i === 2 && (
              <div className="mt-3 flex gap-0.5 justify-center">
                {Array.from({ length: 10 }).map((_, b) => (
                  <motion.div
                    key={b}
                    variants={{
                      hidden: { opacity: 0.2 },
                      show: { opacity: b < 7 ? 1 : 0.25, transition: { delay: reduce ? 0 : 0.3 + b * 0.06, duration: 0.2 } },
                    }}
                    className="w-2 h-5"
                    style={{ backgroundColor: b < 7 ? '#00ff41' : '#173017', boxShadow: b < 7 ? '0 0 6px rgba(0,255,65,0.6)' : 'none' }}
                  />
                ))}
              </div>
            )}
          </motion.div>

          {i < nodes.length - 1 && (
            <motion.div
              variants={{ hidden: { opacity: 0, scale: 0.5 }, show: { opacity: 1, scale: 1, transition: { duration: 0.3 } } }}
              className="text-accent font-pixel px-2 sm:px-3 py-1 rotate-90 sm:rotate-0"
              style={{ fontSize: '20px', textShadow: '0 0 8px rgba(0,255,65,0.6)' }}
            >
              ▸
            </motion.div>
          )}
        </div>
      ))}
    </motion.div>
  )
}
