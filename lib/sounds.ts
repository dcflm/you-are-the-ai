// All sound runs through one shared AudioContext — browsers (esp. Safari)
// cap concurrent contexts, so creating one per beep dies after a few plays.
let sharedCtx: AudioContext | null = null
let enabled = true

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!sharedCtx) {
    const W = window as Window & { webkitAudioContext?: typeof AudioContext }
    const Ctor = window.AudioContext ?? W.webkitAudioContext
    sharedCtx = Ctor ? new Ctor() : null
  }
  if (sharedCtx?.state === 'suspended') void sharedCtx.resume()
  return sharedCtx
}

export function setSoundEnabled(v: boolean) {
  enabled = v
  if (!v) stopBgMusic()
}

export function isSoundEnabled() {
  return enabled
}

function beep(
  ac: AudioContext,
  freq: number,
  type: OscillatorType,
  start: number,
  duration: number,
  vol = 0.13
) {
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.type = type
  osc.frequency.setValueAtTime(freq, ac.currentTime + start)
  gain.gain.setValueAtTime(0, ac.currentTime + start)
  gain.gain.linearRampToValueAtTime(vol, ac.currentTime + start + 0.005)
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + duration)
  osc.start(ac.currentTime + start)
  osc.stop(ac.currentTime + start + duration + 0.01)
}

// ── One-shot effects ────────────────────────────────────────────────────────

export function playMessage() {
  if (!enabled) return
  const ac = getCtx()
  if (!ac) return
  beep(ac, 420, 'square', 0, 0.05, 0.06)
}

export function playClarify() {
  if (!enabled) return
  const ac = getCtx()
  if (!ac) return
  beep(ac, 660, 'square', 0, 0.07, 0.14)
  beep(ac, 990, 'square', 0.08, 0.1, 0.11)
}

export function playClick() {
  if (!enabled) return
  const ac = getCtx()
  if (!ac) return
  beep(ac, 280, 'square', 0, 0.04, 0.1)
}

export function playWin() {
  if (!enabled) return
  const ac = getCtx()
  if (!ac) return
  beep(ac, 523, 'square', 0, 0.1)
  beep(ac, 659, 'square', 0.1, 0.1)
  beep(ac, 784, 'square', 0.2, 0.12)
  beep(ac, 1047, 'square', 0.32, 0.22)
}

export function playFail() {
  if (!enabled) return
  const ac = getCtx()
  if (!ac) return
  beep(ac, 380, 'sawtooth', 0, 0.1, 0.18)
  beep(ac, 260, 'sawtooth', 0.1, 0.1, 0.18)
  beep(ac, 180, 'sawtooth', 0.2, 0.2, 0.18)
}

export function playBruh() {
  if (!enabled) return
  const ac = getCtx()
  if (!ac) return
  beep(ac, 300, 'sawtooth', 0, 0.12, 0.22)
  beep(ac, 150, 'sawtooth', 0.12, 0.18, 0.28)
  beep(ac, 75, 'sawtooth', 0.28, 0.32, 0.28)
}

export function playDing() {
  if (!enabled) return
  const ac = getCtx()
  if (!ac) return
  beep(ac, 880, 'square', 0, 0.07, 0.13)
  beep(ac, 1100, 'square', 0.08, 0.1, 0.1)
}

export function playLevelUp() {
  if (!enabled) return
  const ac = getCtx()
  if (!ac) return
  ;[262, 330, 392, 523, 659, 784].forEach((f, i) => {
    beep(ac, f, 'square', i * 0.08, 0.1)
  })
}

export function playSoundForScore(score: number) {
  if (score >= 80) playWin()
  else if (score >= 50) playDing()
  else if (score >= 25) playFail()
  else playBruh()
}

// ── Background music ────────────────────────────────────────────────────────

let bgMaster: GainNode | null = null
let bgTimer: ReturnType<typeof setTimeout> | null = null
let bgPlaying = false

export function startBgMusic() {
  if (!enabled || bgPlaying) return
  const ac = getCtx()
  if (!ac) return
  bgPlaying = true

  bgMaster = ac.createGain()
  bgMaster.gain.value = 0.022
  bgMaster.connect(ac.destination)

  // C minor pentatonic, C3 range
  const NOTES = [130.81, 155.56, 174.61, 196.0, 233.08]
  const SEQ = [0, 2, 4, 2, 1, 3, 4, 3, 2, 0, 1, 4, 3, 2, 0, 1]
  const STEP = 0.3

  function schedule(t: number) {
    if (!bgPlaying || !bgMaster) return
    SEQ.forEach((n, i) => {
      const noteTime = t + i * STEP
      const osc = ac!.createOscillator()
      const g = ac!.createGain()
      osc.connect(g)
      g.connect(bgMaster!)
      osc.type = 'square'
      osc.frequency.value = NOTES[n]
      g.gain.setValueAtTime(0.6, noteTime)
      g.gain.exponentialRampToValueAtTime(0.0001, noteTime + STEP * 0.55)
      osc.start(noteTime)
      osc.stop(noteTime + STEP * 0.6)
    })
    const loopMs = SEQ.length * STEP * 1000
    bgTimer = setTimeout(() => {
      if (bgPlaying) schedule(ac!.currentTime + 0.05)
    }, loopMs - 300)
  }

  schedule(ac.currentTime + 0.1)
}

export function stopBgMusic() {
  bgPlaying = false
  if (bgTimer) {
    clearTimeout(bgTimer)
    bgTimer = null
  }
  bgMaster?.disconnect()
  bgMaster = null
}
