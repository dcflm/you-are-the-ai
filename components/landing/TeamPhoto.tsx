'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface Props {
  src: string
  index: number
  rotate?: number
  className?: string
  still?: boolean
}

// A pixel-framed team photo shown at its NATURAL aspect ratio (no cropping —
// portraits stay tall, landscapes stay wide), with a subtle CRT scanline + green
// wash so the colour photos sit inside the terminal aesthetic.
export function TeamPhoto({ src, index, rotate = 0, className = '', still = false }: Props) {
  const [failed, setFailed] = useState(false)

  return (
    <motion.div
      initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.85, rotate: rotate * 2 }}
      whileInView={still ? { opacity: 1 } : { opacity: 1, scale: 1, rotate }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ type: 'spring', bounce: 0.4, duration: 0.7 }}
      className={`relative bg-console border-2 border-accent p-2 pb-5 ${className}`}
      style={{ boxShadow: '5px 5px 0 #006420, 0 0 22px rgba(0,255,65,0.18)', rotate: `${rotate}deg` }}
    >
      {/* corner tag */}
      <div className="absolute -top-3 left-2 px-2 py-0.5 bg-accent text-console font-pixel z-20" style={{ fontSize: '9px' }}>
        {String(index).padStart(2, '0')}
      </div>

      {!failed ? (
        <div className="relative overflow-hidden">
          <img
            src={src}
            alt={`Team member ${index}`}
            onError={() => setFailed(true)}
            loading="lazy"
            decoding="async"
            className="w-full h-auto block"
            style={{ filter: 'saturate(0.9) contrast(1.04)' }}
          />
          {/* green wash to harmonise with the matrix theme */}
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(0,255,65,0.07)', mixBlendMode: 'screen' }} />
          {/* CRT scanlines */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.16) 2px, rgba(0,0,0,0.16) 3px)' }}
          />
          {/* inner edge glow */}
          <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: 'inset 0 0 14px rgba(0,255,65,0.18)' }} />
        </div>
      ) : (
        <div className="w-full flex items-center justify-center bg-surface2 border border-dashed border-accent/50" style={{ aspectRatio: '4 / 3' }}>
          <span className="font-pixel text-accent" style={{ fontSize: '12px' }}>THAT&apos;S US</span>
        </div>
      )}

      <p className="mt-2 text-center font-pixel text-accent/70" style={{ fontSize: '8px' }}>
        team_{String(index).padStart(2, '0')}
      </p>
    </motion.div>
  )
}
