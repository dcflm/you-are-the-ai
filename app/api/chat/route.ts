import { NextRequest, NextResponse } from 'next/server'
import { llmComplete, extractLastJson, clampScore } from '@/lib/llm'

export async function POST(req: NextRequest) {
  const { persona, hiddenContext, exchanges, playerMessage, locale } = await req.json()

  if (!playerMessage?.trim()) {
    return NextResponse.json({ reaction: '...', score: 50 }, { status: 400 })
  }

  const history = (exchanges || [])
    .map((e: { playerText: string; userReaction: string }, i: number) =>
      `Turn ${i + 1}:\nAI: "${e.playerText}"\nYou: "${e.userReaction}"`
    )
    .join('\n\n')

  const prompt = `You are playing ${persona}.
Hidden context about your situation (you know this but haven't mentioned unless directly asked): ${hiddenContext}

The player is acting as an AI assistant trying to help you. React naturally to their latest message in 1-3 short conversational sentences. Stay in character — type like someone in a chat, not formal. Write your reaction in ${locale === 'de' ? 'casual German (du-form)' : 'casual English'}.

After your reaction, output ONLY this JSON on a new line (no other text after it): {"score": NUMBER}
score = how satisfied/helped you feel right now: 0-30 frustrated, 31-60 somewhat helped, 61-80 fairly satisfied, 81-100 very satisfied.

${history ? `Previous conversation:\n${history}\n\n` : ''}Latest AI message: "${playerMessage.trim()}"
Your reaction (then JSON on new line):`

  try {
    const raw = await llmComplete(prompt, 220)

    const found = extractLastJson(raw)
    if (!found) {
      return NextResponse.json({ reaction: raw, score: 50 })
    }

    const reaction = raw.slice(0, found.start).trim() || '...'
    try {
      const { score } = JSON.parse(found.str)
      return NextResponse.json({ reaction, score: clampScore(score) })
    } catch {
      return NextResponse.json({ reaction, score: 50 })
    }
  } catch {
    return NextResponse.json({ reaction: 'sorry, still thinking...', score: 50 })
  }
}
