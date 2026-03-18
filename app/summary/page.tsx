'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import type { Answers } from '@/types/questionnaire'
import { SECTION_LABELS } from '@/types/questionnaire'
import { selectMeals, type MealSelections, type Dish } from '@/lib/meal-selector'

const STORAGE_KEY = 'nq_answers_v1'

interface SectionSummary {
  section: string
  items: { label: string; value: string }[]
}

function formatValue(val: string | string[] | null | undefined): string {
  if (val === null || val === undefined) return '—'
  if (Array.isArray(val)) return val.join(', ') || '—'
  return val || '—'
}

function buildSummary(answers: Answers): SectionSummary[] {
  return [
    {
      section: SECTION_LABELS['basics'],
      items: [
        { label: 'Weight', value: formatValue(answers['q1']) },
        { label: 'Age', value: formatValue(answers['q2']) },
        { label: 'Height', value: formatValue(answers['q3']) },
        { label: 'Sex', value: formatValue(answers['q4']) },
        { label: 'Body fat estimate', value: formatValue(answers['q4a'] ?? answers['q4b']) },
      ],
    },
    {
      section: SECTION_LABELS['goal'],
      items: [
        { label: 'Goal', value: formatValue(answers['q5']) },
        { label: 'Aggression', value: formatValue(answers['q6']) },
        { label: 'Target loss', value: formatValue(answers['q7']) },
        { label: 'Target gain', value: formatValue(answers['q8']) },
      ].filter(i => i.value !== '—'),
    },
    {
      section: SECTION_LABELS['activity'],
      items: [
        { label: 'Daily steps', value: formatValue(answers['q9']) },
        { label: 'Day type', value: formatValue(answers['q10']) },
        { label: 'Workouts/week', value: formatValue(answers['q11']) },
        { label: 'Workout types', value: formatValue(answers['q12']) },
      ].filter(i => i.value !== '—'),
    },
    {
      section: SECTION_LABELS['diet-identity'],
      items: [
        { label: 'Diet', value: formatValue(answers['q13']) },
        { label: 'Non-veg avoided', value: formatValue(answers['q13a']) },
      ].filter(i => i.value !== '—'),
    },
    {
      section: SECTION_LABELS['food-habits'],
      items: [
        { label: 'Meal source', value: formatValue(answers['q14']) },
        { label: 'Outside food/week', value: formatValue(answers['q15']) },
        { label: 'Main carbs', value: formatValue(answers['q16']) },
        { label: 'Rotis/day', value: formatValue(answers['q16a']) },
        { label: 'Rice/day', value: formatValue(answers['q16b']) },
        { label: 'Protein sources', value: formatValue(answers['q17a'] ?? answers['q17aa'] ?? answers['q17b'] ?? answers['q17c']) },
        { label: 'Oil/ghee', value: formatValue(answers['q18']) },
        { label: 'Snacks', value: formatValue(answers['q19']) },
        { label: 'Snacks/day', value: formatValue(answers['q20']) },
        { label: 'Chai/coffee', value: formatValue(answers['q21']) },
        { label: 'Milk type', value: formatValue(answers['q21a'] ?? answers['q21b']) },
        { label: 'Cups/day', value: formatValue(answers['q21c']) },
      ].filter(i => i.value !== '—'),
    },
    {
      section: SECTION_LABELS['sweets-drinks'],
      items: [
        { label: 'Sweets frequency', value: formatValue(answers['q22']) },
        { label: 'Sweets amount', value: formatValue(answers['q23']) },
        { label: 'Sweet timing', value: formatValue(answers['q24']) },
        { label: 'Late-night munching', value: formatValue(answers['q25']) },
        { label: 'Sugary drinks', value: formatValue(answers['q26']) },
        { label: 'Fruits/day', value: formatValue(answers['q27']) },
        { label: 'Dry fruits/day', value: formatValue(answers['q28']) },
        { label: 'Preferred cuisines', value: formatValue(answers['q29']) },
      ].filter(i => i.value !== '—'),
    },
    {
      section: SECTION_LABELS['preferences'],
      items: [
        { label: 'Comfort foods', value: formatValue(answers['q33a'] ?? answers['q33b']) },
        { label: "Hard no's", value: formatValue(answers['q34']) },
      ].filter(i => i.value !== '—'),
    },
  ].filter(s => s.items.length > 0)
}

// ── Meal pool card ──────────────────────────────────────────────────────────
function DishPill({ dish }: { dish: Dish }) {
  return (
    <div
      className="flex items-start gap-2 px-3 py-2 rounded-lg text-sm"
      style={{ background: '#FBF7F2' }}
    >
      <span className="flex-1 font-medium capitalize" style={{ color: '#1C1917', fontFamily: 'DM Sans, sans-serif' }}>
        {dish.name}
      </span>
      <span className="shrink-0 text-xs" style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}>
        {dish.cuisine}
      </span>
    </div>
  )
}

function MealPoolCard({
  title,
  dishes,
  index,
}: {
  title: string
  dishes: Dish[]
  index: number
}) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? dishes : dishes.slice(0, 10)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="rounded-xl overflow-hidden"
      style={{ background: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
    >
      {/* header */}
      <div className="px-5 pt-5 pb-3 flex items-center justify-between">
        <div>
          <h3
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: '#D97706', fontFamily: 'DM Sans, sans-serif' }}
          >
            {title}
          </h3>
          <p className="text-xs mt-0.5" style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}>
            {dishes.length} dishes matched
          </p>
        </div>
      </div>

      {/* dish list */}
      <div className="px-4 pb-4 space-y-1.5">
        {visible.map(d => (
          <DishPill key={d.name} dish={d} />
        ))}
      </div>

      {dishes.length > 10 && (
        <button
          type="button"
          onClick={() => setExpanded(v => !v)}
          className="w-full px-5 py-3 text-xs font-medium border-t"
          style={{
            color: '#D97706',
            borderColor: '#F3F4F6',
            fontFamily: 'DM Sans, sans-serif',
          }}
        >
          {expanded ? 'Show less' : `Show all ${dishes.length} dishes`}
        </button>
      )}
    </motion.div>
  )
}

// ── Page ────────────────────────────────────────────────────────────────────
export default function SummaryPage() {
  const router = useRouter()
  const [answers, setAnswers] = useState<Answers>({})
  const [meals, setMeals] = useState<MealSelections | null>(null)
  const [jsonExpanded, setJsonExpanded] = useState(false)
  const [toast, setToast] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as { answers: Answers }
        setAnswers(parsed.answers)
        setMeals(selectMeals(parsed.answers))
      }
    } catch {
      // ignore
    }
  }, [])

  const summary = buildSummary(answers)

  function handleGeneratePlan() {
    setToast(true)
    setTimeout(() => setToast(false), 3000)
  }

  function handleStartOver() {
    localStorage.removeItem(STORAGE_KEY)
    router.push('/questionnaire')
  }

  return (
    <div className="min-h-screen pb-32" style={{ background: '#FBF7F2' }}>
      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-4 left-1/2 z-50 px-6 py-3 rounded-xl text-white text-sm font-medium shadow-lg"
          style={{ transform: 'translateX(-50%)', background: '#1C1917', fontFamily: 'DM Sans, sans-serif' }}
        >
          Plan generation coming soon!
        </motion.div>
      )}

      <div className="max-w-2xl mx-auto px-4 pt-10">
        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'DM Serif Display, serif', color: '#1C1917' }}
        >
          {"Here's what we know about you"}
        </h1>
        <p className="text-base mb-8" style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}>
          Review your answers before we build your plan.
        </p>

        {/* Profile summary cards */}
        <div className="space-y-4">
          {summary.map((section, sIdx) => (
            <motion.div
              key={section.section}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: sIdx * 0.06, duration: 0.4 }}
              className="rounded-xl p-5"
              style={{ background: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
            >
              <h3
                className="text-xs font-semibold uppercase tracking-widest mb-3"
                style={{ color: '#D97706', fontFamily: 'DM Sans, sans-serif' }}
              >
                {section.section}
              </h3>
              <div className="space-y-2">
                {section.items.map(item => (
                  <div key={item.label} className="flex justify-between gap-4 text-sm">
                    <span style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif', minWidth: 120 }}>
                      {item.label}
                    </span>
                    <span
                      className="text-right font-medium"
                      style={{ color: '#1C1917', fontFamily: 'DM Sans, sans-serif' }}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Meal pools from dataset */}
        {meals && (meals.breakfast.length > 0 || meals.lunch.length > 0 || meals.dinner.length > 0) && (
          <div className="mt-8">
            <h2
              className="text-2xl mb-1"
              style={{ fontFamily: 'DM Serif Display, serif', color: '#1C1917' }}
            >
              Your meal pool
            </h2>
            <p className="text-sm mb-5" style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}>
              Dishes matched from the dataset based on your selections, diet, and cuisine preferences.
            </p>
            <div className="space-y-4">
              {meals.breakfast.length > 0 && (
                <MealPoolCard title="Breakfast" dishes={meals.breakfast} index={0} />
              )}
              {meals.lunch.length > 0 && (
                <MealPoolCard title="Lunch" dishes={meals.lunch} index={1} />
              )}
              {meals.dinner.length > 0 && (
                <MealPoolCard title="Dinner" dishes={meals.dinner} index={2} />
              )}
            </div>
          </div>
        )}

        {/* Raw JSON accordion */}
        <div className="mt-8 rounded-xl overflow-hidden" style={{ background: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          <button
            type="button"
            onClick={() => setJsonExpanded(v => !v)}
            className="w-full px-5 py-4 flex items-center justify-between text-sm font-medium"
            style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}
          >
            <span>Raw JSON</span>
            <span>{jsonExpanded ? '▲' : '▼'}</span>
          </button>
          {jsonExpanded && (
            <pre
              className="px-5 pb-5 text-xs overflow-x-auto"
              style={{ color: '#1C1917', fontFamily: 'monospace', maxHeight: 400, overflowY: 'auto' }}
            >
              {JSON.stringify(answers, null, 2)}
            </pre>
          )}
        </div>

        {/* CTA */}
        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={handleGeneratePlan}
            className="w-full py-4 rounded-xl text-white font-semibold text-sm uppercase tracking-widest"
            style={{
              background: '#D97706',
              fontFamily: 'DM Sans, sans-serif',
              letterSpacing: '0.08em',
            }}
          >
            Generate my 3-day plan →
          </button>
          <button
            type="button"
            onClick={handleStartOver}
            className="w-full py-3 text-sm"
            style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}
          >
            Start over
          </button>
        </div>
      </div>
    </div>
  )
}
