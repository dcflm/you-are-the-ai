'use client'

import { useEffect, useRef } from 'react'
import { ChatBubble, TypingIndicator } from './ChatBubble'
import { MemeReaction } from './MemeReaction'
import type { Message, AnswerTag } from '@/types/game'

interface Props {
  messages: Message[]
  revealedCount: number
  clarifyReveal: string | null
  showTyping: boolean
  reactionText: string | null
  memeTag: AnswerTag | null
  memeCaption?: string
}

export function ChatWindow({ messages, revealedCount, clarifyReveal, showTyping, reactionText, memeTag, memeCaption }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [revealedCount, clarifyReveal, showTyping, reactionText, memeTag])

  const visible = messages.slice(0, revealedCount)

  return (
    <div className="flex-1 overflow-y-auto chat-scroll px-4 py-4 flex flex-col gap-3"
      style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(10,15,10,0.82) 100%)' }}>
      {visible.map((msg) => (
        <ChatBubble key={msg.id} from={msg.from} text={msg.text} />
      ))}

      {clarifyReveal && (
        <ChatBubble from="system" text={clarifyReveal} />
      )}

      {showTyping && <TypingIndicator />}

      {reactionText && (
        <ChatBubble from="user" text={reactionText} />
      )}

      {memeTag && reactionText && (
        <MemeReaction tag={memeTag} caption={memeCaption} />
      )}

      <div ref={bottomRef} />
    </div>
  )
}
