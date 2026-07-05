'use client'

import { AsciiArt } from '@/components/AsciiArt'
import { ROBOT } from '@/lib/ascii'
import type { AnswerTag } from '@/types/game'

interface Props {
  tag: AnswerTag
  caption?: string
}

// The AI's reaction to the player's answer — a robot mascot whose expression
// matches the answer tag (license-free ASCII, replaces the old memegen image).
export function MemeReaction({ tag, caption }: Props) {
  return (
    <div className="mx-auto w-fit my-1">
      <AsciiArt art={ROBOT[tag]} caption={caption} size="lg" />
    </div>
  )
}
