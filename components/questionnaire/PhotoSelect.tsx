'use client'

import { motion } from 'framer-motion'

interface Option {
  value: string
  label: string
  subtitle?: string
}

interface PhotoSelectProps {
  options: Option[]
  value: string | null
  onChange: (value: string) => void
  sex: 'Male' | 'Female' | string
}

// Simple SVG body silhouette that changes shape based on fat level index
function BodySilhouette({ index, sex }: { index: number; sex: string }) {
  // index 0 = very lean, 5 = high
  const widthFactor = 0.6 + index * 0.1 // 0.6 to 1.1
  const baseWidth = 30
  const w = baseWidth * widthFactor

  const isFemale = sex === 'Female'

  return (
    <svg width="60" height="100" viewBox="0 0 60 100" fill="none" className="mx-auto">
      {/* Head */}
      <ellipse cx="30" cy="12" rx="9" ry="10" fill="#D97706" opacity={0.4 + index * 0.1} />
      {/* Neck */}
      <rect x="26" y="21" width="8" height="8" rx="2" fill="#D97706" opacity={0.4 + index * 0.1} />
      {/* Shoulders */}
      <ellipse cx="30" cy="32" rx={w * 0.8} ry="6" fill="#D97706" opacity={0.4 + index * 0.1} />
      {/* Torso */}
      {isFemale ? (
        <>
          <path
            d={`M ${30 - w * 0.65} 30 Q ${30 - w * 0.75} 50 ${30 - w * 0.6} 65 L ${30 + w * 0.6} 65 Q ${30 + w * 0.75} 50 ${30 + w * 0.65} 30 Z`}
            fill="#D97706"
            opacity={0.35 + index * 0.08}
          />
        </>
      ) : (
        <>
          <path
            d={`M ${30 - w * 0.7} 28 L ${30 - w * 0.55} 65 L ${30 + w * 0.55} 65 L ${30 + w * 0.7} 28 Z`}
            fill="#D97706"
            opacity={0.35 + index * 0.08}
          />
        </>
      )}
      {/* Legs */}
      <rect x={30 - w * 0.55} y="64" width={w * 0.48} height="32" rx="4" fill="#D97706" opacity={0.4 + index * 0.08} />
      <rect x={30 + w * 0.07} y="64" width={w * 0.48} height="32" rx="4" fill="#D97706" opacity={0.4 + index * 0.08} />
    </svg>
  )
}

export default function PhotoSelect({ options, value, onChange, sex }: PhotoSelectProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {options.map((opt, i) => {
        const selected = value === opt.value
        return (
          <motion.button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            aria-label={`${opt.label} ${opt.subtitle}`}
            onClick={() => onChange(opt.value)}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="flex flex-col items-center p-4 rounded-xl border-2 transition-all duration-200"
            style={{
              background: selected ? '#FEF3C7' : '#FFFFFF',
              borderColor: selected ? '#D97706' : '#E5E7EB',
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              cursor: 'pointer',
            }}
          >
            <div className="relative w-full flex justify-center mb-2">
              <BodySilhouette index={i} sex={sex} />
              {selected && (
                <span
                  className="absolute top-0 right-0 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: '#D97706' }}
                >
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </div>
            <span
              className="text-sm font-medium text-center"
              style={{ color: selected ? '#92400E' : '#1C1917', fontFamily: 'DM Sans, sans-serif' }}
            >
              {opt.label}
            </span>
            <span
              className="text-xs text-center mt-0.5"
              style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}
            >
              {opt.subtitle}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}
