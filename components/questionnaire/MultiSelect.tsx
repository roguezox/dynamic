'use client'

import { useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Option {
  value: string
  label: string
  subtitle?: string
}

interface MultiSelectProps {
  options: Option[]
  value: string[]
  onChange: (value: string[]) => void
  maxSelect?: number
  exclusiveOptions?: string[]
}

export default function MultiSelect({ options, value, onChange, maxSelect, exclusiveOptions = [] }: MultiSelectProps) {
  const isAtMax = maxSelect !== undefined && value.length >= maxSelect

  const handleToggle = useCallback((optVal: string) => {
    const isSelected = value.includes(optVal)
    const isExclusive = exclusiveOptions.includes(optVal)

    if (isSelected) {
      // Deselect
      onChange(value.filter(v => v !== optVal))
    } else {
      if (isExclusive) {
        // Exclusive option selected — clear everything else
        onChange([optVal])
      } else {
        // Normal option — deselect any exclusive options
        const withoutExclusive = value.filter(v => !exclusiveOptions.includes(v))
        if (maxSelect && withoutExclusive.length >= maxSelect) {
          // Cap reached, do nothing (but shake handled at parent level)
          return
        }
        onChange([...withoutExclusive, optVal])
      }
    }
  }, [value, onChange, maxSelect, exclusiveOptions])

  const selectedCount = value.length

  return (
    <div>
      {selectedCount > 0 && maxSelect && (
        <div className="mb-3 flex items-center gap-2">
          <span
            className="px-3 py-1 rounded-full text-sm font-medium"
            style={{ background: '#FEF3C7', color: '#92400E', fontFamily: 'DM Sans, sans-serif' }}
          >
            {selectedCount} / {maxSelect} selected
          </span>
        </div>
      )}
      <div
        role="group"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {options.map(opt => {
          const selected = value.includes(opt.value)
          const disabled = !selected && isAtMax && !exclusiveOptions.includes(opt.value)

          return (
            <motion.button
              key={opt.value}
              type="button"
              aria-pressed={selected}
              aria-label={opt.label}
              disabled={disabled}
              onClick={() => handleToggle(opt.value)}
              whileTap={selected || !disabled ? { scale: 0.97 } : {}}
              transition={{ duration: 0.15 }}
              className="text-left p-4 rounded-xl border-2 transition-all duration-200 relative"
              style={{
                background: selected ? '#FEF3C7' : '#FFFFFF',
                borderColor: selected ? '#D97706' : '#E5E7EB',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                opacity: disabled ? 0.5 : 1,
                cursor: disabled ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={e => {
                if (!selected && !disabled) {
                  (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-1px)'
                  ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
                }
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'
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
              <AnimatePresence>
                {selected && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: '#D97706' }}
                  >
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4l2.5 2.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
