import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        console:  '#000000',
        surface:  '#0a0f0a',
        surface2: '#111a11',
        border:   '#1e3a1e',
        accent:   '#00ff41',
        green:    '#39ff14',
        red:      '#ff2d55',
        amber:    '#ffcc00',
        purple:   '#bf5fff',
        ink:      '#c8ffc8',
        muted:    '#4a7a4a',
        dim:      '#243824',
        matrix:   '#00ff41',
        // ── light-mode landing palette (terminal-on-paper) ──
        paper:    '#eef3e8',
        paper2:   '#e3ebd9',
        paper3:   '#d7e1c9',
        leaf:     '#0c7a34',
        leafdk:   '#0a5a27',
        leafdim:  '#6c8767',
        inkdk:    '#16241b',
        leafbd:   '#bccdad',
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
        pixel: ['var(--font-pixel)', 'monospace'],
      },
      animation: {
        'pulse-dot': 'pulse 1.5s cubic-bezier(0.4,0,0.6,1) infinite',
        'glitch': 'glitch 4s step-end infinite',
        'flicker': 'flicker 8s step-end infinite',
        'scan': 'scan 6s linear infinite',
      },
    },
  },
  plugins: [],
}

export default config
