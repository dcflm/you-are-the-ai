'use client'

// A faint, high-detail ASCII portrait (generated from the team's own photos)
// used as decorative background texture behind a landing section. Non-interactive
// and hidden from screen readers; kept very low-opacity so foreground text stays
// readable.
interface Props {
  art: string
  className?: string
  opacity?: number
  fontSize?: number
}

export function AsciiBackdrop({ art, className = '', opacity = 0.08, fontSize = 7 }: Props) {
  return (
    <pre
      aria-hidden
      className={`absolute pointer-events-none select-none text-accent font-mono z-0 ${className}`}
      style={{
        fontSize: `${fontSize}px`,
        lineHeight: 1,
        opacity,
        whiteSpace: 'pre',
        margin: 0,
        textShadow: '0 0 4px rgba(0,255,65,0.35)',
      }}
    >
      {art}
    </pre>
  )
}
