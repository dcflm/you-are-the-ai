'use client'

import { motion } from 'framer-motion'

interface Props {
  captionBar: string
  href?: string | null
  comingSoonLabel: string
  reduce?: boolean
  /** when set, the frame plays this video instead of the coming-soon placeholder */
  videoSrc?: string | null
}

// Dark 9:16 reel frame for the Instagram street-interview clip. Plays `videoSrc`
// when provided; otherwise shows the coming-soon placeholder.
export function IGPlaceholder({ captionBar, href, comingSoonLabel, reduce = false, videoSrc }: Props) {
  const frame = (
    <div
      className="bg-surface border-2 border-accent overflow-hidden"
      style={{ aspectRatio: '9 / 16', width: '100%', maxWidth: 340, boxShadow: '5px 5px 0 #006420, 0 0 20px rgba(0,255,65,0.15)' }}
    >
      <div className="px-3 py-2 border-b-2 border-accent/60 font-pixel text-accent/80 flex items-center gap-2 bg-console" style={{ fontSize: '10px' }}>
        <span className="text-accent animate-pulse">●</span>
        <span className="truncate">{captionBar}</span>
      </div>

      <div className="relative bg-console flex items-center justify-center" style={{ height: 'calc(100% - 34px)' }}>
        {videoSrc ? (
          <video
            src={videoSrc}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
          />
        ) : (
          <>
            {!reduce && (
              <div
                className="absolute left-0 right-0 h-24 animate-scan pointer-events-none"
                style={{ top: '-100%', background: 'linear-gradient(to bottom, transparent, rgba(0,255,65,0.2), transparent)' }}
              />
            )}
            <motion.div
              animate={reduce ? undefined : { scale: [1, 1.09, 1] }}
              transition={reduce ? undefined : { duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
              className="w-20 h-20 border-2 border-accent flex items-center justify-center text-accent text-3xl"
              style={{ boxShadow: '0 0 22px rgba(0,255,65,0.4)' }}
            >
              ▶
            </motion.div>
            <div className="absolute bottom-5 left-0 right-0 text-center font-pixel text-accent/70" style={{ fontSize: '10px' }}>
              {comingSoonLabel}
            </div>
          </>
        )}
      </div>
    </div>
  )

  // With a video, don't wrap in a link (controls need the clicks).
  if (videoSrc) return <div className="mx-auto w-fit">{frame}</div>

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="block mx-auto w-fit">{frame}</a>
  ) : (
    <div className="mx-auto w-fit">{frame}</div>
  )
}
