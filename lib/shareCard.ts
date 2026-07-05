// Generates a 1080x1920 (9:16) PNG score card for Instagram-Story sharing,
// drawn with the native Canvas 2D API in the game's terminal style. No libs.

export interface ShareCardOpts {
  score: number
  emoji: string
  archetypeLabel: string
  archetypeSubtitle: string
  title: string
  accuracyLabel: string
  challengeLine: string
  url: string
}

const W = 1080
const H = 1920

function scoreColor(score: number): string {
  if (score >= 75) return '#39ff14'
  if (score >= 45) return '#ffcc00'
  return '#ff2d55'
}

// wrap text to a max width, return the lines
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

export async function generateShareCard(opts: ShareCardOpts): Promise<Blob> {
  // next/font emits hashed family names — read the real family list from the CSS vars
  const root = getComputedStyle(document.body)
  const pixel = root.getPropertyValue('--font-pixel').trim() || 'monospace'
  const mono = root.getPropertyValue('--font-geist-mono').trim() || 'monospace'

  // ensure the fonts are actually loaded before drawing
  try {
    await Promise.all([
      document.fonts.load(`64px ${pixel}`),
      document.fonts.load(`120px ${pixel}`),
      document.fonts.load(`32px ${mono}`),
    ])
    await document.fonts.ready
  } catch {
    /* fall back to whatever is available */
  }

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no 2d context')

  const accent = '#00ff41'
  const ink = '#c8ffc8'
  const dim = '#4a7a4a'
  const sc = scoreColor(opts.score)

  // ── background ──
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, W, H)

  // subtle radial glow
  const grad = ctx.createRadialGradient(W / 2, H * 0.42, 80, W / 2, H * 0.42, 900)
  grad.addColorStop(0, 'rgba(0,255,65,0.06)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.30)'
  for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2)

  // neon border frame
  ctx.strokeStyle = accent
  ctx.lineWidth = 4
  ctx.shadowColor = accent
  ctx.shadowBlur = 24
  ctx.strokeRect(40, 40, W - 80, H - 80)
  ctx.shadowBlur = 0
  // corner ticks
  ctx.lineWidth = 6
  const t = 60
  const cs = [
    [40, 40, 1, 1],
    [W - 40, 40, -1, 1],
    [40, H - 40, 1, -1],
    [W - 40, H - 40, -1, -1],
  ]
  for (const [x, y, sx, sy] of cs) {
    ctx.beginPath()
    ctx.moveTo(x, y + sy * t)
    ctx.lineTo(x, y)
    ctx.lineTo(x + sx * t, y)
    ctx.stroke()
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  const cx = W / 2

  // ── status + title ──
  ctx.fillStyle = accent
  ctx.font = `22px ${mono}`
  ctx.fillText('> SYSTEM_ONLINE', cx, 190)

  ctx.shadowColor = accent
  ctx.shadowBlur = 22
  ctx.fillStyle = accent
  ctx.font = `58px ${pixel}`
  ctx.fillText(opts.title.toUpperCase(), cx, 300)
  ctx.shadowBlur = 0

  // ── emoji ──
  ctx.font = '150px sans-serif'
  ctx.fillText(opts.emoji, cx, 560)

  // ── archetype label + subtitle ──
  ctx.shadowColor = accent
  ctx.shadowBlur = 14
  ctx.fillStyle = accent
  ctx.font = `34px ${pixel}`
  for (const line of wrapLines(ctx, opts.archetypeLabel.toUpperCase(), W - 200)) {
    ctx.fillText(line, cx, 660)
  }
  ctx.shadowBlur = 0
  ctx.fillStyle = ink
  ctx.font = `28px ${mono}`
  let sy = 720
  for (const line of wrapLines(ctx, opts.archetypeSubtitle, W - 240)) {
    ctx.fillText(line, cx, sy)
    sy += 42
  }

  // ── accuracy label + big score ──
  ctx.fillStyle = dim
  ctx.font = `28px ${mono}`
  ctx.fillText(opts.accuracyLabel.toUpperCase(), cx, 850)

  ctx.shadowColor = sc
  ctx.shadowBlur = 40
  ctx.fillStyle = sc
  ctx.font = `240px ${pixel}`
  ctx.fillText(`${opts.score}%`, cx, 1130)
  ctx.shadowBlur = 0

  // ── segmented accuracy bar ──
  const blocks = 20
  const barW = W - 240
  const gap = 6
  const bw = (barW - gap * (blocks - 1)) / blocks
  const bx = 120
  const by = 1200
  const filled = Math.round((opts.score / 100) * blocks)
  for (let i = 0; i < blocks; i++) {
    ctx.fillStyle = i < filled ? sc : '#1e3a1e'
    ctx.fillRect(bx + i * (bw + gap), by, bw, 34)
  }

  // ── challenge headline ──
  ctx.shadowColor = accent
  ctx.shadowBlur = 18
  ctx.fillStyle = accent
  ctx.font = `48px ${pixel}`
  let chy = 1440
  for (const line of wrapLines(ctx, opts.challengeLine.toUpperCase(), W - 200)) {
    ctx.fillText(line, cx, chy)
    chy += 78
  }
  ctx.shadowBlur = 0

  // ── footer ──
  ctx.fillStyle = ink
  ctx.font = `30px ${mono}`
  ctx.fillText(opts.url.replace(/^https?:\/\//, ''), cx, H - 150)
  ctx.fillStyle = dim
  ctx.font = `24px ${mono}`
  ctx.fillText('#YouAreTheAI', cx, H - 100)

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
  })
}
