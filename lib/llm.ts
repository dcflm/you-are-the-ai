// Shared client for the Hugging Face Inference Providers router (free tier).
// OpenAI-compatible chat-completions endpoint; plain fetch, no SDK.
const HF_URL = 'https://router.huggingface.co/v1/chat/completions'
const DEFAULT_MODEL = 'Qwen/Qwen2.5-7B-Instruct:cheapest'

/** Single-turn completion. Throws on HTTP/parse failure so callers can fall back. */
export async function llmComplete(prompt: string, maxTokens: number): Promise<string> {
  const res = await fetch(HF_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.HF_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.HF_MODEL || DEFAULT_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: maxTokens,
      stream: false,
    }),
  })
  if (!res.ok) throw new Error(`HF router error ${res.status}`)
  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content
  if (typeof content !== 'string' || !content.trim()) throw new Error('Empty completion')
  return stripFences(content.trim())
}

/** Remove ```/```json fences that small models like to wrap output in. */
function stripFences(text: string): string {
  return text.replace(/```(?:json)?\s*([\s\S]*?)```/g, '$1').trim()
}

/** Find the LAST balanced {...} block in the text. Returns the JSON string and where it starts. */
export function extractLastJson(text: string): { str: string; start: number } | null {
  const end = text.lastIndexOf('}')
  if (end === -1) return null
  let depth = 0
  for (let i = end; i >= 0; i--) {
    if (text[i] === '}') depth++
    else if (text[i] === '{') {
      depth--
      if (depth === 0) return { str: text.slice(i, end + 1), start: i }
    }
  }
  return null
}

export function clampScore(n: unknown, fallback = 50): number {
  const v = Math.round(Number(n))
  return Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : fallback
}
