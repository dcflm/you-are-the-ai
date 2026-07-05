import type { AnswerTag } from '@/types/game'

// License-free minimalist kaomoji faces (authored in-house), styled to match the
// terminal look. One expressive face per game answer-tag, plus landing scenes.

// ── Game: the AI's face reacting to the player's answer ───────────────────────
export const ROBOT: Record<AnswerTag, string> = {
  good: '(｡◕‿‿◕｡)',
  refuse: '(╯°□°)╯',
  clarify: '( ◔_◔)?',
  overconfident: '(˵ ͡° ͜ʖ ͡°˵)',
  hallucinate: '¯\\_(ツ)_/¯',
}

// ── Landing: one face per accent slot ─────────────────────────────────────────
export type SceneName = 'robot' | 'typing' | 'fine' | 'drake' | 'mindBlown'

export const SCENES: Record<SceneName, string> = {
  robot: '⊂(◉‿◉)つ',
  typing: '( •͡˘ _•͡˘)ノð',
  fine: '(◡‿◡)',
  drake: '(¬‿¬)',
  mindBlown: '(☉_☉)',
}
