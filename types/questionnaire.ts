export type QuestionId =
  | 'q1' | 'q2' | 'q3' | 'q4' | 'q4a' | 'q4b'
  | 'q5' | 'q6' | 'q7' | 'q8'
  | 'q9' | 'q10' | 'q11' | 'q12'
  | 'q13' | 'q13a'
  | 'q14' | 'q15'
  | 'q16' | 'q16a' | 'q16b'
  | 'q17a' | 'q17aa' | 'q17b' | 'q17c'
  | 'q18'
  | 'q19' | 'q20'
  | 'q21' | 'q21a' | 'q21b' | 'q21c'
  | 'q22' | 'q23' | 'q24'
  | 'q25' | 'q26' | 'q27' | 'q28' | 'q29'
  | 'q30a' | 'q30b' | 'q30c' | 'q30d'
  | 'q31a' | 'q31b' | 'q31c' | 'q31d'
  | 'q32a' | 'q32b' | 'q32c' | 'q32d'
  | 'q33a' | 'q33b'
  | 'q34'

export type AnswerValue = string | string[] | null

export type Answers = Partial<Record<QuestionId, AnswerValue>>

export type InputType = 'text' | 'single' | 'multi' | 'photo'

export interface QuestionOption {
  value: string
  label: string
  subtitle?: string
}

export interface QuestionDef {
  id: QuestionId
  section: SectionId
  title: string
  subtitle?: string
  inputType: InputType
  maxSelect?: number
  options?: QuestionOption[]
  required: boolean
  placeholder?: string
  exclusiveOptions?: string[]
}

export type SectionId =
  | 'basics' | 'goal' | 'activity'
  | 'diet-identity' | 'food-habits'
  | 'sweets-drinks' | 'meals' | 'preferences'

export const SECTION_LABELS: Record<SectionId, string> = {
  'basics': 'The Basics',
  'goal': 'Your Goal',
  'activity': 'Activity Level',
  'diet-identity': 'Diet Identity',
  'food-habits': 'Food Habits',
  'sweets-drinks': 'Sweets & Drinks',
  'meals': 'Your Meals',
  'preferences': 'Preferences',
}

export const SECTION_DESCRIPTIONS: Record<SectionId, string> = {
  'basics': 'A few numbers to start with',
  'goal': 'What do you want to achieve?',
  'activity': 'How active are you day-to-day?',
  'diet-identity': 'What do you eat?',
  'food-habits': 'Your daily eating patterns',
  'sweets-drinks': 'The sweet stuff',
  'meals': 'Your typical meals',
  'preferences': 'Final touches',
}
