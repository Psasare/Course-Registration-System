'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

export type DropdownOption = {
  value: string
  label: string
}

type Props = {
  options: DropdownOption[]
  value?: string
  onChange?: (value: string) => void
  name?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  style?: React.CSSProperties
}

export default function AnimatedDropdown({ options, value, onChange, name, placeholder = "Select an option", required, disabled, style }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  
  // Keep internal state for uncontrolled usage (like within native HTML forms)
  const [internalValue, setInternalValue] = useState(value || '')
  
  const containerRef = useRef<HTMLDivElement>(null)

  // Sync external value
  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value)
    }
  }, [value])

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handleSelect = (optionValue: string) => {
    setInternalValue(optionValue)
    if (onChange) {
      onChange(optionValue)
    }
    setIsOpen(false)
  }

  const selectedOption = options.find(o => o.value === internalValue)
  const displayLabel = selectedOption ? selectedOption.label : placeholder

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', ...style }}>
      {/* Hidden input for native form submission */}
      {name && (
        <input 
          type="hidden" 
          name={name} 
          value={internalValue} 
          required={required} 
        />
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '0.75rem 1rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          color: internalValue ? 'var(--text-primary)' : 'var(--text-secondary)',
          cursor: disabled ? 'not-allowed' : 'pointer',
          outline: 'none',
          fontFamily: 'inherit',
          fontSize: '0.95rem',
          transition: 'all 0.2s ease',
          boxShadow: isOpen ? '0 0 0 2px var(--brand-primary-light)' : 'none',
          borderColor: isOpen ? 'var(--brand-primary)' : 'var(--border-color)',
          opacity: disabled ? 0.6 : 1
        }}
      >
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {displayLabel}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
          style={{ display: 'flex', alignItems: 'center' }}
        >
          <ChevronDown size={18} opacity={0.6} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -10, scaleY: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              top: 'calc(100% + 0.5rem)',
              left: 0,
              right: 0,
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 50,
              maxHeight: '250px',
              overflowY: 'auto',
              transformOrigin: 'top'
            }}
          >
            <ul style={{ listStyle: 'none', padding: '0.5rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {options.length === 0 ? (
                <li style={{ padding: '0.75rem', color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9rem' }}>
                  No options
                </li>
              ) : (
                options.map(option => {
                  const isSelected = option.value === internalValue
                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        onClick={() => handleSelect(option.value)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '0.6rem 0.75rem',
                          background: isSelected ? 'rgba(0, 59, 130, 0.08)' : 'transparent',
                          border: 'none',
                          borderRadius: 'var(--radius-sm)',
                          color: isSelected ? 'var(--brand-primary)' : 'var(--text-primary)',
                          fontWeight: isSelected ? 600 : 400,
                          cursor: 'pointer',
                          transition: 'background 0.15s ease',
                          fontSize: '0.95rem'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'var(--bg-secondary)'
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.background = 'transparent'
                        }}
                      >
                        {option.label}
                      </button>
                    </li>
                  )
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
