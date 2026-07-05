export type Locale = 'en' | 'de'

export type AnswerTag = 'hallucinate' | 'refuse' | 'clarify' | 'good' | 'overconfident'

export type GamePhase =
  | 'landing'
  | 'mode-select'
  | 'level-intro'
  | 'revealing'
  | 'awaiting-answer'
  | 'answered'
  | 'debrief'
  | 'results'

export type GameMode = 'classic' | 'chat'

export type LevelType = 'standard' | 'free-chat'

export interface Message {
  id: string
  from: 'user' | 'system'
  text: string
  delay: number
}

export interface ClarifyOption {
  buttonLabel: string
  revealText: string
}

export interface Answer {
  id: string
  text: string
  score: number
  tag: AnswerTag
  feedbackLabel: string
  userReaction: string
}

export interface Debrief {
  headline: string
  explanation: string
  aiConnection: string
  tip: string
  instagramSlot: string | null
}

export interface Level {
  id: string
  number: number
  myth: string
  subtitle: string
  clarifyTokens: number
  messages: Message[]
  clarifyOption: ClarifyOption
  answers: Answer[]
  gradingPrompt: string
  debrief: Debrief
  type?: LevelType
  persona?: string
  hiddenContext?: string
}

export interface FreeChatExchange {
  playerText: string
  userReaction: string
  score: number
}

export interface LevelResult {
  levelId: string
  score: number
  answerId: string
  answerTag: AnswerTag
  clarifyUsed: boolean
  aiGrade: { score: number; feedback: string } | null
}

export interface AiGrade {
  score: number
  feedback: string
}

export interface Archetype {
  label: string
  subtitle: string
  emoji: string
  minPct: number
}
