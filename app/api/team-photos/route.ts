import { NextResponse } from 'next/server'
import { readdir } from 'fs/promises'
import path from 'path'

export const dynamic = 'force-dynamic'

// Lists whatever image files live in /public/team — drop any photos there
// (any name, any count) and they appear on the landing automatically.
export async function GET() {
  try {
    const dir = path.join(process.cwd(), 'public', 'team')
    const files = await readdir(dir)
    const photos = files
      .filter(f => /\.(jpe?g|png|webp|gif|heic)$/i.test(f))
      .sort()
      .map(f => `/team/${encodeURIComponent(f)}`)
    return NextResponse.json({ photos })
  } catch {
    return NextResponse.json({ photos: [] })
  }
}
