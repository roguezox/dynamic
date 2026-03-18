'use client'

import type { QuestionId, Answers, AnswerValue } from '@/types/questionnaire'
import { getQuestionById } from '@/lib/questions'
import { getFilteredQ17aaOptions } from '@/lib/flowEngine'
import SingleSelect from './SingleSelect'
import MultiSelect from './MultiSelect'
import TextInput from './TextInput'
import PhotoSelect from './PhotoSelect'
import { useState } from 'react'

interface QuestionBlockProps {
  questionId: QuestionId
  answers: Answers
  setAnswer: (id: QuestionId, value: AnswerValue) => void
  error?: string
  autoFocus?: boolean
}

function QuestionBlock({ questionId, answers, setAnswer, error, autoFocus }: QuestionBlockProps) {
  const def = getQuestionById(questionId)
  const currentValue = answers[questionId] ?? null

  const [customComfort, setCustomComfort] = useState('')

  const stringVal = typeof currentValue === 'string' ? currentValue : ''
  const arrayVal = Array.isArray(currentValue) ? currentValue : []

  function handleSingleChange(val: string) {
    setAnswer(questionId, val || null)
  }

  function handleMultiChange(val: string[]) {
    setAnswer(questionId, val)
  }

  function handleTextChange(val: string) {
    setAnswer(questionId, val)
  }

  // Dynamic filter for q17aa
  const options = (() => {
    if (questionId === 'q17aa') {
      const avoided = getFilteredQ17aaOptions(answers)
      return (def.options ?? []).filter(o => !avoided.includes(o.value))
    }
    return def.options ?? []
  })()

  return (
    <div>
      <h2
        className="text-2xl mb-1 leading-tight"
        style={{ fontFamily: 'DM Serif Display, serif', color: '#1C1917' }}
        tabIndex={-1}
      >
        {def.title}
        {!def.required && <span className="text-base ml-2" style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}>(optional)</span>}
      </h2>
      {def.subtitle && (
        <p className="text-sm mb-4" style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}>
          {def.subtitle}
        </p>
      )}

      <div className="mt-4">
        {def.inputType === 'text' && (
          <TextInput
            value={stringVal}
            onChange={handleTextChange}
            placeholder={def.placeholder}
            autoFocus={autoFocus}
            error={error}
          />
        )}
        {def.inputType === 'single' && (
          <SingleSelect
            options={options}
            value={stringVal || null}
            onChange={handleSingleChange}
          />
        )}
        {def.inputType === 'multi' && (
          <>
            <MultiSelect
              options={options}
              value={arrayVal}
              onChange={handleMultiChange}
              maxSelect={def.maxSelect}
              exclusiveOptions={def.exclusiveOptions}
            />
            {/* q33b: "Type my own" inline text input */}
            {questionId === 'q33b' && arrayVal.includes('Type my own') && (
              <div className="mt-4">
                <TextInput
                  value={customComfort}
                  onChange={val => {
                    setCustomComfort(val)
                    // Store as separate entry — append to answers
                    setAnswer('q34' as QuestionId, answers['q34'] ? String(answers['q34']) : '')
                  }}
                  placeholder="Type your comfort food…"
                  autoFocus
                />
              </div>
            )}
          </>
        )}
        {def.inputType === 'photo' && (
          <PhotoSelect
            options={options}
            value={stringVal || null}
            onChange={handleSingleChange}
            sex={String(answers['q4'] ?? '')}
          />
        )}
      </div>

      {error && def.inputType !== 'text' && (
        <p className="mt-3 text-sm" style={{ color: '#D97706', fontFamily: 'DM Sans, sans-serif' }}>
          {error}
        </p>
      )}
    </div>
  )
}

interface QuestionRendererProps {
  screenQuestions: QuestionId[]
  answers: Answers
  setAnswer: (id: QuestionId, value: AnswerValue) => void
  errors: Partial<Record<QuestionId, string>>
}

export default function QuestionRenderer({ screenQuestions, answers, setAnswer, errors }: QuestionRendererProps) {
  return (
    <div className="space-y-10">
      {screenQuestions.map((qId, i) => (
        <QuestionBlock
          key={qId}
          questionId={qId}
          answers={answers}
          setAnswer={setAnswer}
          error={errors[qId]}
          autoFocus={i === 0}
        />
      ))}
    </div>
  )
}
