'use client'

import { motion } from 'framer-motion'

interface Option {
  value: string
  label: string
  subtitle?: string
}

interface SingleSelectProps {
  options: Option[]
  value: string | null
  onChange: (value: string) => void
  columns?: number
}

export default function SingleSelect({ options, value, onChange, columns = 2 }: SingleSelectProps) {
  const gridCols = columns === 1 ? 'grid-cols-1' : columns === 3 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'

  return (
    <div
      role="group"
      className={`grid gap-3 ${gridCols}`}
    >
      {options.map(opt => {
        const selected = value === opt.value
        return (
          <motion.button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            aria-label={opt.label}
            onClick={() => onChange(selected ? '' : opt.value)}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="text-left p-4 rounded-xl border-2 transition-all duration-200 relative"
            style={{
              background: selected ? '#FEF3C7' : '#FFFFFF',
              borderColor: selected ? '#D97706' : '#E5E7EB',
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              cursor: 'pointer',
            }}
            onMouseEnter={e => {
              if (!selected) {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
                ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
              }
            }}
            onMouseLeave={e => {
              if (!selected) {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'
              }
            }}
          >
            <span
              className="block font-medium text-base leading-snug"
              style={{ color: selected ? '#92400E' : '#1C1917', fontFamily: 'DM Sans, sans-serif' }}
            >
              {opt.label}
            </span>
            {opt.subtitle && (
              <span className="block text-sm mt-0.5" style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}>
                {opt.subtitle}
              </span>
            )}
            {selected && (
              <span
                className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: '#D97706' }}
              >
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                  <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
