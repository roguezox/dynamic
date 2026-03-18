'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuestionnaire } from '@/context/QuestionnaireContext'
import { validateScreen } from '@/lib/validators'
import { getQuestionById } from '@/lib/questions'
import { SECTION_LABELS } from '@/types/questionnaire'
import QuestionRenderer from './QuestionRenderer'
import type { QuestionId } from '@/types/questionnaire'

const slideVariants = {
  enterForward: { x: '60px', opacity: 0 },
  enterBackward: { x: '-60px', opacity: 0 },
  center: { x: 0, opacity: 1 },
  exitForward: { x: '-60px', opacity: 0 },
  exitBackward: { x: '60px', opacity: 0 },
}

export default function QuestionnaireShell() {
  const { state, setAnswer, nextScreen, prevScreen, currentScreenQuestions } = useQuestionnaire()
  const router = useRouter()
  const [errors, setErrors] = useState<Partial<Record<QuestionId, string>>>({})
  const [shakeNext, setShakeNext] = useState(false)
  const titleRef = useRef<HTMLDivElement>(null)
  const isLast = state.currentScreen === state.totalScreens - 1

  const progress = state.totalScreens > 0
    ? ((state.currentScreen + 1) / state.totalScreens) * 100
    : 0

  // Get current section from first question on screen
  const currentSection = (() => {
    const firstQ = currentScreenQuestions[0]
    if (!firstQ) return 'basics'
    try {
      return getQuestionById(firstQ).section
    } catch {
      return 'basics'
    }
  })()

  // Focus title when screen changes
  useEffect(() => {
    titleRef.current?.focus()
  }, [state.currentScreen])

  const handleNext = useCallback(() => {
    const valid = validateScreen(currentScreenQuestions, state.answers)
    if (!valid) {
      // Set errors
      const newErrors: Partial<Record<QuestionId, string>> = {}
      currentScreenQuestions.forEach(qId => {
        try {
          const def = getQuestionById(qId)
          if (def.required) {
            const val = state.answers[qId]
            const hasVal = val !== null && val !== undefined && (Array.isArray(val) ? val.length > 0 : String(val).trim() !== '')
            if (!hasVal) {
              newErrors[qId] = def.inputType === 'text' ? 'This field is required' : 'Please make a selection to continue'
            }
          }
        } catch {
          // ignore
        }
      })
      setErrors(newErrors)
      setShakeNext(true)
      setTimeout(() => setShakeNext(false), 500)
      return
    }

    setErrors({})

    if (isLast) {
      router.push('/summary')
      return
    }

    nextScreen()
  }, [currentScreenQuestions, state.answers, isLast, nextScreen, router])

  const handlePrev = useCallback(() => {
    setErrors({})
    prevScreen()
  }, [prevScreen])

  // Clear errors when answers change
  useEffect(() => {
    setErrors({})
  }, [state.answers])

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#FBF7F2' }}>
      {/* Sticky header */}
      <div
        className="sticky top-0 z-20 px-4 pt-4 pb-3"
        style={{ background: '#FBF7F2', borderBottom: '1px solid rgba(0,0,0,0.06)' }}
      >
        {/* Progress bar */}
        <div
          className="w-full h-1.5 rounded-full mb-3"
          style={{ background: '#E5E7EB' }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ background: '#D97706' }}
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 30 }}
          />
        </div>

        {/* Step counter + section label */}
        <div className="flex items-center justify-between">
          <p
            className="text-sm font-medium"
            style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}
            aria-live="polite"
          >
            Step {state.currentScreen + 1} of {state.totalScreens}
          </p>
          <p
            className="text-sm font-medium uppercase tracking-wider"
            style={{ color: '#D97706', fontFamily: 'DM Sans, sans-serif', fontSize: '11px' }}
          >
            {SECTION_LABELS[currentSection as keyof typeof SECTION_LABELS] ?? ''}
          </p>
        </div>
      </div>

      {/* Question area */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={state.currentScreen}
            variants={slideVariants}
            initial={state.direction === 'forward' ? 'enterForward' : 'enterBackward'}
            animate="center"
            exit={state.direction === 'forward' ? 'exitForward' : 'exitBackward'}
            transition={{ type: 'spring', stiffness: 300, damping: 30, duration: 0.3 }}
            className="px-4 pt-8 pb-32"
            ref={titleRef as React.RefObject<HTMLDivElement>}
            tabIndex={-1}
            style={{ outline: 'none' }}
          >
            <QuestionRenderer
              screenQuestions={currentScreenQuestions}
              answers={state.answers}
              setAnswer={setAnswer}
              errors={errors}
            />

            {/* Error message for the screen */}
            {Object.keys(errors).length > 0 && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-sm"
                style={{ color: '#D97706', fontFamily: 'DM Sans, sans-serif' }}
                aria-live="polite"
              >
                Please make a selection to continue
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating bottom bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-20 px-4 py-4 flex gap-3"
        style={{
          background: 'linear-gradient(to top, #FBF7F2 80%, transparent)',
          paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
        }}
      >
        {state.currentScreen > 0 && (
          <button
            type="button"
            onClick={handlePrev}
            className="px-6 py-4 rounded-xl text-sm font-semibold uppercase tracking-widest border-2 transition-all duration-200"
            style={{
              fontFamily: 'DM Sans, sans-serif',
              letterSpacing: '0.08em',
              borderColor: '#E5E7EB',
              color: '#78716C',
              background: 'transparent',
            }}
          >
            Back
          </button>
        )}

        <motion.button
          type="button"
          onClick={handleNext}
          animate={shakeNext ? { x: [0, -6, 6, -6, 6, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-1 py-4 rounded-xl text-sm font-semibold uppercase tracking-widest text-white transition-all duration-200"
          style={{
            fontFamily: 'DM Sans, sans-serif',
            letterSpacing: '0.08em',
            background: '#D97706',
          }}
        >
          {isLast ? 'See my summary \u2192' : 'Next'}
        </motion.button>
      </div>
    </div>
  )
}
