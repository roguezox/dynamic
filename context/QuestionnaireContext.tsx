'use client'

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import type { Answers, QuestionId, AnswerValue } from '@/types/questionnaire'
import { getVisibleScreens, getTotalScreens } from '@/lib/flowEngine'

interface QuestionnaireState {
  answers: Answers
  currentScreen: number
  totalScreens: number
  direction: 'forward' | 'backward'
}

type Action =
  | { type: 'SET_ANSWER'; questionId: QuestionId; value: AnswerValue }
  | { type: 'NEXT_SCREEN' }
  | { type: 'PREV_SCREEN' }
  | { type: 'RESET' }
  | { type: 'RESTORE'; answers: Answers; currentScreen: number }

function computeState(answers: Answers, currentScreen: number): Omit<QuestionnaireState, 'direction'> {
  const screens = getVisibleScreens(answers)
  const totalScreens = screens.length
  const clamped = Math.min(currentScreen, totalScreens - 1)
  return { answers, currentScreen: clamped, totalScreens }
}

function reducer(state: QuestionnaireState, action: Action): QuestionnaireState {
  switch (action.type) {
    case 'SET_ANSWER': {
      const newAnswers = { ...state.answers, [action.questionId]: action.value }
      const { totalScreens, currentScreen } = computeState(newAnswers, state.currentScreen)
      return { ...state, answers: newAnswers, totalScreens, currentScreen }
    }
    case 'NEXT_SCREEN': {
      const next = Math.min(state.currentScreen + 1, state.totalScreens - 1)
      return { ...state, currentScreen: next, direction: 'forward' }
    }
    case 'PREV_SCREEN': {
      const prev = Math.max(state.currentScreen - 1, 0)
      return { ...state, currentScreen: prev, direction: 'backward' }
    }
    case 'RESET': {
      const fresh = computeState({}, 0)
      return { ...fresh, direction: 'forward' }
    }
    case 'RESTORE': {
      const restored = computeState(action.answers, action.currentScreen)
      return { ...restored, direction: 'forward' }
    }
    default:
      return state
  }
}

interface ContextValue {
  state: QuestionnaireState
  setAnswer: (questionId: QuestionId, value: AnswerValue) => void
  nextScreen: () => void
  prevScreen: () => void
  reset: () => void
  currentScreenQuestions: QuestionId[]
}

const QuestionnaireContext = createContext<ContextValue | null>(null)

const STORAGE_KEY = 'nq_answers_v1'

export function QuestionnaireProvider({ children }: { children: React.ReactNode }) {
  const initial = computeState({}, 0)
  const [state, dispatch] = useReducer(reducer, { ...initial, direction: 'forward' as const })

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as { answers: Answers; currentScreen: number }
        dispatch({ type: 'RESTORE', answers: parsed.answers, currentScreen: parsed.currentScreen })
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        answers: state.answers,
        currentScreen: state.currentScreen,
      }))
    } catch {
      // ignore
    }
  }, [state.answers, state.currentScreen])

  const setAnswer = useCallback((questionId: QuestionId, value: AnswerValue) => {
    dispatch({ type: 'SET_ANSWER', questionId, value })
  }, [])

  const nextScreen = useCallback(() => dispatch({ type: 'NEXT_SCREEN' }), [])
  const prevScreen = useCallback(() => dispatch({ type: 'PREV_SCREEN' }), [])
  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    dispatch({ type: 'RESET' })
  }, [])

  const screens = getVisibleScreens(state.answers)
  const currentScreenQuestions: QuestionId[] = screens[state.currentScreen] ?? []

  return (
    <QuestionnaireContext.Provider value={{ state, setAnswer, nextScreen, prevScreen, reset, currentScreenQuestions }}>
      {children}
    </QuestionnaireContext.Provider>
  )
}

export function useQuestionnaire() {
  const ctx = useContext(QuestionnaireContext)
  if (!ctx) throw new Error('useQuestionnaire must be used within QuestionnaireProvider')
  return ctx
}
