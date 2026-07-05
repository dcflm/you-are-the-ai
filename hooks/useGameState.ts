'use client'

import { useReducer } from 'react'
import type { GamePhase, GameMode, LevelResult, AiGrade, AnswerTag } from '@/types/game'

interface GameState {
  phase: GamePhase
  mode: GameMode
  currentLevelIndex: number
  clarifyTokensLeft: number
  messagesRevealed: number
  clarifyUsed: boolean
  selectedAnswerId: string | null
  selectedAnswerScore: number
  selectedAnswerTag: AnswerTag | null
  results: LevelResult[]
  freeText: string
  aiGrading: boolean
  aiGrade: AiGrade | null
}

type Action =
  | { type: 'START_GAME' }
  | { type: 'SELECT_MODE'; mode: GameMode }
  | { type: 'START_LEVEL'; clarifyTokens: number }
  | { type: 'REVEAL_NEXT_MESSAGE' }
  | { type: 'ALL_MESSAGES_REVEALED' }
  | { type: 'USE_CLARIFY' }
  | { type: 'SELECT_ANSWER'; answerId: string; score: number; tag: AnswerTag }
  | { type: 'SHOW_DEBRIEF' }
  | { type: 'SET_FREE_TEXT'; text: string }
  | { type: 'START_AI_GRADING' }
  | { type: 'AI_GRADE_RECEIVED'; grade: AiGrade }
  | { type: 'NEXT_LEVEL'; levelsCount: number }
  | { type: 'COMPLETE_FREE_LEVEL'; score: number; levelsCount: number }

const initialState: GameState = {
  phase: 'landing',
  mode: 'classic',
  currentLevelIndex: 0,
  clarifyTokensLeft: 0,
  messagesRevealed: 0,
  clarifyUsed: false,
  selectedAnswerId: null,
  selectedAnswerScore: 0,
  selectedAnswerTag: null,
  results: [],
  freeText: '',
  aiGrading: false,
  aiGrade: null,
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_GAME':
      return { ...initialState, phase: 'mode-select' }

    case 'SELECT_MODE':
      return { ...initialState, mode: action.mode, phase: 'level-intro' }

    case 'START_LEVEL':
      return {
        ...state,
        phase: 'revealing',
        clarifyTokensLeft: action.clarifyTokens,
        messagesRevealed: 0,
        clarifyUsed: false,
        selectedAnswerId: null,
        selectedAnswerScore: 0,
        selectedAnswerTag: null,
        freeText: '',
        aiGrade: null,
        aiGrading: false,
      }

    case 'REVEAL_NEXT_MESSAGE':
      return { ...state, messagesRevealed: state.messagesRevealed + 1 }

    case 'ALL_MESSAGES_REVEALED':
      return { ...state, phase: 'awaiting-answer' }

    case 'USE_CLARIFY':
      return {
        ...state,
        clarifyTokensLeft: Math.max(0, state.clarifyTokensLeft - 1),
        clarifyUsed: true,
      }

    case 'SELECT_ANSWER':
      return {
        ...state,
        phase: 'answered',
        selectedAnswerId: action.answerId,
        selectedAnswerScore: action.score,
        selectedAnswerTag: action.tag,
      }

    case 'SHOW_DEBRIEF':
      return { ...state, phase: 'debrief' }

    case 'SET_FREE_TEXT':
      return { ...state, freeText: action.text }

    case 'START_AI_GRADING':
      return { ...state, aiGrading: true }

    case 'AI_GRADE_RECEIVED': {
      const effectiveScore = Math.max(state.selectedAnswerScore, action.grade.score)
      return {
        ...state,
        aiGrading: false,
        aiGrade: action.grade,
        selectedAnswerScore: effectiveScore,
      }
    }

    case 'NEXT_LEVEL': {
      const result: LevelResult = {
        levelId: `level-${state.currentLevelIndex + 1}`,
        score: state.selectedAnswerScore,
        answerId: state.selectedAnswerId!,
        answerTag: state.selectedAnswerTag!,
        clarifyUsed: state.clarifyUsed,
        aiGrade: state.aiGrade,
      }
      const newResults = [...state.results, result]
      const nextIndex = state.currentLevelIndex + 1
      const isLast = nextIndex >= action.levelsCount

      return {
        ...state,
        results: newResults,
        currentLevelIndex: isLast ? state.currentLevelIndex : nextIndex,
        phase: isLast ? 'results' : 'level-intro',
        messagesRevealed: 0,
        clarifyUsed: false,
        selectedAnswerId: null,
        selectedAnswerScore: 0,
        selectedAnswerTag: null,
        freeText: '',
        aiGrade: null,
        aiGrading: false,
      }
    }

    case 'COMPLETE_FREE_LEVEL': {
      const tag: AnswerTag = action.score >= 75 ? 'good' : action.score >= 40 ? 'clarify' : 'refuse'
      const result: LevelResult = {
        levelId: `level-${state.currentLevelIndex + 1}`,
        score: action.score,
        answerId: 'free-chat',
        answerTag: tag,
        clarifyUsed: false,
        aiGrade: null,
      }
      const newResults = [...state.results, result]
      const nextIndex = state.currentLevelIndex + 1
      const isLast = nextIndex >= action.levelsCount

      return {
        ...state,
        results: newResults,
        currentLevelIndex: isLast ? state.currentLevelIndex : nextIndex,
        phase: isLast ? 'results' : 'level-intro',
        messagesRevealed: 0,
        clarifyUsed: false,
        selectedAnswerId: null,
        selectedAnswerScore: 0,
        selectedAnswerTag: null,
        freeText: '',
        aiGrade: null,
        aiGrading: false,
      }
    }

    default:
      return state
  }
}

export function useGameState() {
  return useReducer(reducer, initialState)
}
