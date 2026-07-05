import type { Metadata } from 'next'
import { JetBrains_Mono, Press_Start_2P } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
})

const jetbrainsSans = JetBrains_Mono({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
})

const pressStart = Press_Start_2P({
  variable: '--font-pixel',
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'You Are The AI',
  description: 'An interactive game where you play the role of an AI — and learn how it really works.',
  openGraph: {
    title: 'You Are The AI',
    description: 'Think you know how AI works? Try being one.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jetbrainsSans.variable} ${jetbrainsMono.variable} ${pressStart.variable} h-full`}>
      <body className="h-full overflow-hidden bg-console text-ink font-mono">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
