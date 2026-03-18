import type { Answers, QuestionId } from '@/types/questionnaire'
import rawDishes from './dishes.json'

export interface Dish {
  name: string
  cuisine: string
  preference: string
  protein: string
  time: string
  prep: string
  cook: string
  codes: string[]
  options: string[]
}

export interface MealSelections {
  breakfast: Dish[]
  lunch: Dish[]
  dinner: Dish[]
}

const ALL_DISHES = rawDishes as Dish[]

// Q13 → allowed cleaned_ai_food_preference values
function allowedPreferences(diet: string): string[] {
  switch (diet) {
    case 'Vegan':           return ['vegan']
    case 'Vegetarian':      return ['vegetarian', 'vegan']
    case 'Eggetarian':      return ['eggetarian', 'vegetarian', 'vegan']
    case 'Non-vegetarian':  return ['vegetarian', 'vegan', 'eggetarian', 'non_vegetarian']
    default:                return ['vegetarian', 'vegan', 'eggetarian', 'non_vegetarian']
  }
}

// Q13a avoidance labels → cleaned_protein_anchor values to exclude
const AVOIDANCE_TO_PROTEIN: Record<string, string> = {
  Chicken: 'CHICKEN',
  Mutton:  'MUTTON',
  Eggs:    'EGGS',
  Fish:    'FISH_SEAFOOD',
  Prawns:  'FISH_SEAFOOD',
}

function excludedProteins(avoided: string[]): string[] {
  if (avoided.includes('I eat everything')) return []
  return Array.from(new Set(avoided.map(a => AVOIDANCE_TO_PROTEIN[a]).filter(Boolean)))
}

// Q29 option labels → ai_cuisine_bucket values
const CUISINE_MAP: Record<string, string> = {
  'North Indian / Punjabi':     'North Indian/ Punjabi',
  'South Indian':                'South Indian',
  'Andhra / Hyderabadi':        'Andhra Hyderabade',
  'Kerala / Malabar':           'Kerala/Malabar',
  'Mughlai / kebab / tandoor':  'Mughali/kebab/tandoor',
  'Indo-Chinese':                'Indo-Chinese',
  'Italian':                     'Italian',
  'Tex-Mex':                     'Tex-Mex (burrito bowls, tacos)',
}

// diet → question code suffixes for breakfast/lunch/dinner
const DIET_CODES: Record<string, { b: string; l: string; d: string }> = {
  Vegetarian:     { b: '30a', l: '31a', d: '32a' },
  'Non-vegetarian': { b: '30b', l: '31b', d: '32b' },
  Eggetarian:     { b: '30c', l: '31c', d: '32c' },
  Vegan:          { b: '30d', l: '31d', d: '32d' },
}

function getSelected(answers: Answers, code: string): string[] {
  const qid = ('q' + code) as QuestionId
  const val = answers[qid]
  return Array.isArray(val) ? val : []
}

function pickDishes(
  mealCode: string,
  selectedBuckets: string[],
  allowedPrefs: string[],
  excludedProt: string[],
  preferredCuisines: string[],
  minCount: number = 20,
): Dish[] {
  const prefix    = mealCode.slice(0, 2)
  const timeLabel = prefix === '30' ? 'BREAKFAST' : prefix === '31' ? 'LUNCH' : 'DINNER'

  const passesDiet = (d: Dish) =>
    allowedPrefs.includes(d.preference) && !excludedProt.includes(d.protein)

  // Base pool: correct time of meal + has this diet-specific code + passes diet/avoidance
  const basePool = ALL_DISHES.filter(d =>
    d.time.includes(timeLabel) && d.codes.includes(mealCode) && passesDiet(d)
  )

  // Sort: preferred cuisines first, then anything else
  const sortByCuisine = (dishes: Dish[]): Dish[] => {
    if (preferredCuisines.length === 0) return dishes
    return [...dishes].sort((a, b) =>
      (preferredCuisines.includes(a.cuisine) ? 0 : 1) -
      (preferredCuisines.includes(b.cuisine) ? 0 : 1)
    )
  }

  if (selectedBuckets.length === 0) {
    return sortByCuisine(basePool).slice(0, minCount)
  }

  // Equal quota: distribute minCount slots across selected options
  // e.g. 2 options → [5,5]; 3 options → [4,3,3]
  const N      = selectedBuckets.length
  const quotas = selectedBuckets.map((_, i) =>
    Math.floor(minCount / N) + (i < minCount % N ? 1 : 0)
  )

  const result: Dish[] = []
  const seen   = new Set<string>()

  for (let i = 0; i < N; i++) {
    const optionLower = selectedBuckets[i].toLowerCase()
    const candidates  = sortByCuisine(
      basePool.filter(d => {
        const idx = d.codes.indexOf(mealCode)
        return (d.options[idx] ?? '').toLowerCase() === optionLower
      })
    )
    let taken = 0
    for (const d of candidates) {
      if (taken >= quotas[i]) break
      if (!seen.has(d.name)) {
        result.push(d)
        seen.add(d.name)
        taken++
      }
    }
  }

  // Pad to minCount with remaining cuisine-sorted base pool dishes
  if (result.length < minCount) {
    for (const d of sortByCuisine(basePool)) {
      if (result.length >= minCount) break
      if (!seen.has(d.name)) {
        result.push(d)
        seen.add(d.name)
      }
    }
  }

  return result
}

export function selectMeals(answers: Answers): MealSelections {
  const diet = String(answers['q13'] ?? '')
  const avoided = Array.isArray(answers['q13a']) ? (answers['q13a'] as string[]) : []
  const cuisinePrefs = Array.isArray(answers['q29']) ? (answers['q29'] as string[]) : []

  const allowedPrefs = allowedPreferences(diet)
  const excProteins = excludedProteins(avoided)
  const preferredCuisines = cuisinePrefs.map(c => CUISINE_MAP[c]).filter(Boolean)

  const codes = DIET_CODES[diet] ?? DIET_CODES['Vegetarian']

  const breakfastSelected = getSelected(answers, codes.b).filter(s => s !== 'I skip it')
  const lunchSelected     = getSelected(answers, codes.l)

  // "Same as lunch" for dinner means use the same buckets as lunch
  const dinnerRaw      = getSelected(answers, codes.d)
  const dinnerSelected = dinnerRaw.includes('Same as lunch') ? lunchSelected : dinnerRaw

  return {
    breakfast: pickDishes(codes.b, breakfastSelected, allowedPrefs, excProteins, preferredCuisines),
    lunch:     pickDishes(codes.l, lunchSelected,     allowedPrefs, excProteins, preferredCuisines),
    dinner:    pickDishes(codes.d, dinnerSelected,    allowedPrefs, excProteins, preferredCuisines),
  }
}
