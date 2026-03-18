'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import type { SectionId } from '@/types/questionnaire'
import { SECTION_LABELS, SECTION_DESCRIPTIONS } from '@/types/questionnaire'

interface SectionDividerProps {
  sectionId: SectionId
  onContinue: () => void
}

export default function SectionDivider({ sectionId, onContinue }: SectionDividerProps) {
  useEffect(() => {
    const timer = setTimeout(onContinue, 1500)
    return () => clearTimeout(timer)
  }, [onContinue])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      onClick={onContinue}
      className="fixed inset-0 flex flex-col items-center justify-center cursor-pointer"
      style={{
        background: 'linear-gradient(135deg, #FBF7F2 0%, #FEF3C7 100%)',
        zIndex: 10,
      }}
    >
      <div className="text-center px-8">
        <p className="text-sm font-medium uppercase tracking-widest mb-4" style={{ color: '#D97706', fontFamily: 'DM Sans, sans-serif' }}>
          Next up
        </p>
        <h2 className="text-4xl mb-3" style={{ fontFamily: 'DM Serif Display, serif', color: '#1C1917' }}>
          {SECTION_LABELS[sectionId]}
        </h2>
        <p className="text-base" style={{ color: '#78716C', fontFamily: 'DM Sans, sans-serif' }}>
          {SECTION_DESCRIPTIONS[sectionId]}
        </p>
      </div>
    </motion.div>
  )
}
