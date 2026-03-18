import type { QuestionId, Answers } from '@/types/questionnaire'

function getStringAnswer(answers: Answers, id: QuestionId): string {
  const val = answers[id]
  if (typeof val === 'string') return val
  return ''
}

function getArrayAnswer(answers: Answers, id: QuestionId): string[] {
  const val = answers[id]
  if (Array.isArray(val)) return val
  return []
}

function includesAny(arr: string[], items: string[]): boolean {
  return items.some(item => arr.includes(item))
}

// Returns all screen groups in order, given current answers
// Each screen group is an array of QuestionIds shown together
export function getOrderedScreens(answers: Answers): QuestionId[][] {
  const screens: QuestionId[][] = []

  const diet = getStringAnswer(answers, 'q13')
  const sex = getStringAnswer(answers, 'q4')
  const goal = getStringAnswer(answers, 'q5')
  const workouts = getStringAnswer(answers, 'q11')
  const carbs = getArrayAnswer(answers, 'q16')
  const snacks = getArrayAnswer(answers, 'q19')
  const chai = getStringAnswer(answers, 'q21')
  const sweets = getStringAnswer(answers, 'q22')

  // basics
  screens.push(['q1'])
  screens.push(['q2'])
  screens.push(['q3'])
  screens.push(['q4'])

  if (sex === 'Female') {
    screens.push(['q4a'])
  } else if (sex === 'Male') {
    screens.push(['q4b'])
  } else {
    // default to q4b placeholder if sex not yet answered
    screens.push(['q4b'])
  }

  // goal
  screens.push(['q5'])
  screens.push(['q6'])

  if (goal === 'Fat loss') {
    screens.push(['q7'])
  } else if (goal === 'Muscle gain') {
    screens.push(['q8'])
  }

  // activity
  screens.push(['q9'])
  screens.push(['q10'])
  screens.push(['q11'])

  if (workouts !== '0 (not right now)') {
    screens.push(['q12'])
  }

  // diet identity
  screens.push(['q13'])

  if (diet === 'Non-vegetarian') {
    screens.push(['q13a'])
  }

  // food habits
  screens.push(['q14'])
  screens.push(['q15'])
  screens.push(['q16'])

  // q16a and q16b — same screen if both conditions
  const hasRotiParatha = includesAny(carbs, ['Roti', 'Paratha'])
  const hasRice = carbs.includes('Rice')

  if (hasRotiParatha && hasRice) {
    screens.push(['q16a', 'q16b'])
  } else if (hasRotiParatha) {
    screens.push(['q16a'])
  } else if (hasRice) {
    screens.push(['q16b'])
  }

  // protein variant
  if (diet === 'Vegetarian') {
    screens.push(['q17a'])
  } else if (diet === 'Non-vegetarian') {
    screens.push(['q17aa'])
  } else if (diet === 'Vegan') {
    screens.push(['q17b'])
  } else if (diet === 'Eggetarian') {
    screens.push(['q17c'])
  } else {
    screens.push(['q17a']) // default
  }

  screens.push(['q18'])
  screens.push(['q19'])

  const dontSnack = snacks.includes("I don't snack much")
  if (!dontSnack && snacks.length > 0) {
    screens.push(['q20'])
  } else if (snacks.length === 0) {
    // not yet answered q19, show q20 by default for navigation
    screens.push(['q20'])
  }

  screens.push(['q21'])

  // q21a/b + q21c
  const isBlack = chai === 'Black'
  const dontDrinkChai = chai === "I don't drink tea/coffee"

  if (!dontDrinkChai) {
    const milkQ = diet === 'Vegan' ? 'q21b' : 'q21a'
    if (!isBlack) {
      screens.push([milkQ, 'q21c'])
    } else {
      screens.push(['q21c'])
    }
  }

  // sweets
  screens.push(['q22'])

  const neverSweets = sweets === 'Never'
  if (!neverSweets) {
    screens.push(['q23', 'q24'])
  }

  screens.push(['q25'])
  screens.push(['q26'])
  screens.push(['q27'])
  screens.push(['q28'])
  screens.push(['q29'])

  // breakfast
  if (diet === 'Vegetarian') screens.push(['q30a'])
  else if (diet === 'Non-vegetarian') screens.push(['q30b'])
  else if (diet === 'Eggetarian') screens.push(['q30c'])
  else if (diet === 'Vegan') screens.push(['q30d'])
  else screens.push(['q30a'])

  // lunch
  if (diet === 'Vegetarian') screens.push(['q31a'])
  else if (diet === 'Non-vegetarian') screens.push(['q31b'])
  else if (diet === 'Eggetarian') screens.push(['q31c'])
  else if (diet === 'Vegan') screens.push(['q31d'])
  else screens.push(['q31a'])

  // dinner
  if (diet === 'Vegetarian') screens.push(['q32a'])
  else if (diet === 'Non-vegetarian') screens.push(['q32b'])
  else if (diet === 'Eggetarian') screens.push(['q32c'])
  else if (diet === 'Vegan') screens.push(['q32d'])
  else screens.push(['q32a'])

  // comfort foods
  if (diet === 'Non-vegetarian') screens.push(['q33b'])
  else screens.push(['q33a'])

  screens.push(['q34'])

  return screens
}

// Recompute screens based on CURRENT answers (after each answer change)
export function getVisibleScreens(answers: Answers): QuestionId[][] {
  return getOrderedScreens(answers)
}

export function getScreenQuestions(screenIndex: number, answers: Answers): QuestionId[] {
  const screens = getVisibleScreens(answers)
  return screens[screenIndex] ?? []
}

export function getTotalScreens(answers: Answers): number {
  return getVisibleScreens(answers).length
}

// Get filtered options for q17aa based on q13a
export function getFilteredQ17aaOptions(answers: Answers): string[] {
  const avoided = getArrayAnswer(answers, 'q13a')
  if (avoided.includes('I eat everything')) return [] // no filter

  const meatMap: Record<string, string> = {
    'Chicken': 'Chicken',
    'Mutton': 'Mutton',
    'Fish': 'Fish',
    'Prawns': 'Prawns',
    'Buffalo': 'Buffalo',
  }

  return avoided.filter(a => meatMap[a] !== undefined)
}
