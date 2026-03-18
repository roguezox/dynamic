import type { QuestionId, Answers, QuestionDef } from '@/types/questionnaire'
import { getQuestionById } from '@/lib/questions'

export function validateQuestion(qId: QuestionId, answers: Answers): boolean {
  let def: QuestionDef
  try {
    def = getQuestionById(qId)
  } catch {
    return true
  }

  if (!def.required) return true

  const val = answers[qId]

  if (val === null || val === undefined) return false
  if (Array.isArray(val)) return val.length > 0
  if (typeof val === 'string') return val.trim() !== ''
  return false
}

export function validateScreen(screenQuestions: QuestionId[], answers: Answers): boolean {
  return screenQuestions.every(qId => validateQuestion(qId, answers))
}
