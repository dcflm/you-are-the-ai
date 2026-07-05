import { NextRequest, NextResponse } from 'next/server'
import { llmComplete, extractLastJson, clampScore } from '@/lib/llm'

export async function POST(req: NextRequest) {
  const { gradingPrompt, playerAnswer, locale } = await req.json()

  if (!playerAnswer?.trim()) {
    return NextResponse.json({ score: 0, feedback: 'No answer provided.' }, { status: 400 })
  }

  const prompt = `${gradingPrompt}\n\nPlayer's free-text response: "${playerAnswer.trim()}"\n\nReturn ONLY valid JSON with no markdown: {"score": <0-100>, "feedback": "<one sentence max 15 words, written in ${locale === 'de' ? 'German' : 'English'}>"}`

  try {
    const raw = await llmComplete(prompt, 150)

    const found = extractLastJson(raw)
    if (!found) throw new Error('No JSON in response')

    const result = JSON.parse(found.str)
    return NextResponse.json({
      score: clampScore(result.score),
      feedback: String(result.feedback ?? '').slice(0, 120),
    })
  } catch {
    return NextResponse.json(
      { score: 50, feedback: 'Your answer shows some understanding of the situation.' },
      { status: 200 }
    )
  }
}
