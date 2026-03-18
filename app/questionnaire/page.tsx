'use client'

import { QuestionnaireProvider } from '@/context/QuestionnaireContext'
import QuestionnaireShell from '@/components/questionnaire/QuestionnaireShell'

export default function QuestionnairePage() {
  return (
    <QuestionnaireProvider>
      <QuestionnaireShell />
    </QuestionnaireProvider>
  )
}
