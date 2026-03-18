'use client'

import { useEffect, useRef } from 'react'

interface TextInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
  autoFocus?: boolean
  error?: string
}

export default function TextInput({ value, onChange, placeholder, maxLength = 200, autoFocus, error }: TextInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus()
    }
  }, [autoFocus])

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full px-4 py-4 text-xl rounded-xl border-2 outline-none transition-all duration-200 font-sans"
        style={{
          background: '#FFFFFF',
          color: '#1C1917',
          borderColor: error ? '#EF4444' : value ? '#D97706' : '#E5E7EB',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
        onFocus={e => {
          e.target.style.borderColor = '#D97706'
          e.target.style.boxShadow = '0 0 0 3px rgba(217,119,6,0.15)'
        }}
        onBlur={e => {
          e.target.style.borderColor = error ? '#EF4444' : value ? '#D97706' : '#E5E7EB'
          e.target.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)'
        }}
      />
      {error && (
        <p className="mt-2 text-sm" style={{ color: '#EF4444' }}>{error}</p>
      )}
      {maxLength && (
        <p className="mt-1 text-xs text-right" style={{ color: '#78716C' }}>
          {value.length} / {maxLength}
        </p>
      )}
    </div>
  )
}
