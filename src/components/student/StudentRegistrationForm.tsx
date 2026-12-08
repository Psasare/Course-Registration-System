'use client'

import { useState, useTransition } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { submitRegistration, dropRegistration } from '@/actions/registration'
import { Trash2 } from 'lucide-react'
import AnimatedDropdown from '@/components/ui/AnimatedDropdown'

type Course = {
  id: string
  code: string
  title: string
  credits: number
  type: string
  program: string
}

type Registration = {
  id: string
  courseId: string
  status: string
  semester: string
}

type Props = {
  availableCourses: Course[]
  existingRegistrations: Registration[]
  activeSemester: number
  settings: { registrationOpen: boolean, maxCreditsPerSemester: number }
}

export default function StudentRegistrationForm({ availableCourses, existingRegistrations, activeSemester, settings }: Props) {
  const [selectedCourses, setSelectedCourses] = useState<string[]>([])
  const [isPending, startTransition] = useTransition()
  const [activeTab, setActiveTab] = useState<'CORE' | 'ELECTIVE'>('CORE')
  const [selectedProgram, setSelectedProgram] = useState<string>('ALL')
  const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null)
  
  // Need router for the semester toggle
  const router = useRouter()
  const pathname = usePathname()

  const registeredCourseIds = existingRegistrations.map(r => r.courseId)
  
  const handleToggle = (courseId: string) => {
    setSelectedCourses(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedCourses.length === 0) {
      setMessage({ text: 'Please select at least one course.', type: 'error' })
      return
    }

    startTransition(async () => {
      setMessage(null)
      const semesterString = activeSemester === 1 ? 'First Semester 2026/2027' : 'Second Semester 2026/2027'
      const res = await submitRegistration(selectedCourses, semesterString)
      if (res.error) {
        setMessage({ text: res.error, type: 'error' })
      } else {
        setMessage({ text: 'Registration submitted successfully!', type: 'success' })
        setSelectedCourses([]) // Clear selections on success
      }
    })
  }

  const handleDrop = (e: React.MouseEvent, regId: string) => {
    e.preventDefault() // Prevent form submission
    if (!confirm('Are you sure you want to drop this course?')) return

    startTransition(async () => {
      setMessage(null)
      const res = await dropRegistration(regId)
      if (res.error) {
        setMessage({ text: res.error, type: 'error' })
      } else {
        setMessage({ text: 'Course dropped successfully.', type: 'success' })
      }
    })
  }

  const programs = Array.from(new Set(availableCourses.map(c => c.program))).sort()
  const displayedCourses = availableCourses.filter(c => 
    c.type === activeTab && 
    (selectedProgram === 'ALL' || c.program === selectedProgram)
  )

  if (!settings.registrationOpen) {
    return (
      <div style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(24px)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', padding: '3rem', textAlign: 'center', margin: '2rem 0' }}>
        <h2 style={{ color: 'var(--danger)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          Registration is Closed
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>Course registration for this semester has concluded. Please contact your academic advisor or the administration for special requests.</p>
      </div>
    )
  }

  const registeredCredits = availableCourses.filter(c => registeredCourseIds.includes(c.id)).reduce((acc, c) => acc + c.credits, 0)
  const selectedCredits = availableCourses.filter(c => selectedCourses.includes(c.id)).reduce((acc, c) => acc + c.credits, 0)
  const totalCredits = registeredCredits + selectedCredits
  const maxCredits = settings.maxCreditsPerSemester || 21

  return (
    <div style={{ background: 'var(--glass-bg)', backdropFilter: 'blur(24px)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
      
      {/* Semester Toggle */}
      <div style={{ padding: '1rem 1.5rem', display: 'flex', gap: '1rem', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-color)' }}>
        <button 
          onClick={() => { router.push(`${pathname}?semester=1`); setSelectedCourses([]) }}
          className={`btn ${activeSemester === 1 ? 'btn-primary' : 'btn-secondary'}`}
          style={{ flex: 1, padding: '0.5rem', fontSize: '0.9rem' }}
        >
          First Semester
        </button>
        <button 
          onClick={() => { router.push(`${pathname}?semester=2`); setSelectedCourses([]) }}
          className={`btn ${activeSemester === 2 ? 'btn-primary' : 'btn-secondary'}`}
          style={{ flex: 1, padding: '0.5rem', fontSize: '0.9rem' }}
        >
          Second Semester
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
        <button 
          onClick={() => setActiveTab('CORE')}
          style={{ flex: 1, padding: '1rem', background: activeTab === 'CORE' ? 'var(--bg-primary)' : 'transparent', border: 'none', borderBottom: activeTab === 'CORE' ? '2px solid var(--brand-primary)' : '2px solid transparent', fontWeight: activeTab === 'CORE' ? 600 : 400, cursor: 'pointer', transition: 'all 0.2s ease' }}
        >
          Core Courses
        </button>
        <button 
          onClick={() => setActiveTab('ELECTIVE')}
          style={{ flex: 1, padding: '1rem', background: activeTab === 'ELECTIVE' ? 'var(--bg-primary)' : 'transparent', border: 'none', borderBottom: activeTab === 'ELECTIVE' ? '2px solid var(--brand-primary)' : '2px solid transparent', fontWeight: activeTab === 'ELECTIVE' ? 600 : 400, cursor: 'pointer', transition: 'all 0.2s ease' }}
        >
          Elective Courses
        </button>
      </div>

      {/* Program Filter & Credits */}
      <div style={{ padding: '1rem 1.5rem', background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.95rem', fontWeight: 600 }}>
          Filter by Program:
          <AnimatedDropdown 
            value={selectedProgram}
            onChange={(val) => setSelectedProgram(val)}
            options={[
              { label: "All Available Programs", value: "ALL" },
              ...programs.map(p => ({ label: p, value: p }))
            ]}
            style={{ flex: 1, minWidth: '200px' }}
          />
        </label>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Credits:</span>
          <span style={{ fontSize: '1.05rem', fontWeight: 800, color: totalCredits > maxCredits ? 'var(--danger)' : 'var(--brand-primary)' }}>
            {totalCredits} <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>/ {maxCredits}</span>
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
        {message && (
          <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', background: message.type === 'success' ? 'var(--success-light, #d1fae5)' : 'var(--danger-light, #fee2e2)', color: message.type === 'success' ? 'var(--success, #065f46)' : 'var(--danger, #991b1b)' }}>
            {message.text}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
          {displayedCourses.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem 0' }}>No {activeTab.toLowerCase()} courses available for your level.</p>
          ) : (
            displayedCourses.map(course => {
              const isRegistered = registeredCourseIds.includes(course.id)
              const isSelected = selectedCourses.includes(course.id)
              const wouldExceedLimit = !isSelected && !isRegistered && (totalCredits + course.credits > maxCredits)
              const isDisabled = isRegistered || isPending || wouldExceedLimit
              
              return (
                  <label 
                    key={course.id} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '1rem', 
                      padding: '1rem', 
                      borderRadius: 'var(--radius-md)', 
                      border: isRegistered ? '1px solid var(--success)' : isSelected ? '2px solid var(--brand-primary)' : '1px solid var(--border-color)', 
                      background: isRegistered ? 'var(--success-light, #f0fdf4)' : isSelected ? 'rgba(0, 59, 130, 0.08)' : 'var(--bg-primary)',
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                      opacity: isRegistered ? 0.7 : wouldExceedLimit ? 0.5 : 1,
                      transition: 'all 0.2s ease'
                    }}
                    title={wouldExceedLimit ? 'Exceeds maximum credits' : ''}
                  >
                    <input 
                      type="checkbox" 
                      disabled={isDisabled}
                      checked={isRegistered || isSelected}
                      onChange={() => handleToggle(course.id)}
                      style={{ width: '1.2rem', height: '1.2rem', cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: 0, fontSize: '1.05rem', color: isRegistered ? 'var(--success, #166534)' : isSelected ? 'var(--brand-primary)' : 'var(--text-primary)' }}>
                        {course.code}: {course.title}
                      </h4>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: isSelected ? 'var(--brand-primary)' : 'var(--text-secondary)' }}>{course.credits} Credits</span>
                    </div>
                  {isRegistered && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--success, #166534)' }}>
                        Registered
                      </span>
                      {existingRegistrations.find(r => r.courseId === course.id)?.status === 'PENDING' && (
                        <button
                          onClick={(e) => handleDrop(e, existingRegistrations.find(r => r.courseId === course.id)!.id)}
                          disabled={isPending}
                          style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: isPending ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
                          title="Drop Course"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  )}
                </label>
              )
            })
          )}
        </div>

        <button 
          type="submit" 
          disabled={selectedCourses.length === 0 || isPending}
          className="btn btn-primary" 
          style={{ width: '100%', padding: '0.75rem', fontSize: '1rem', opacity: selectedCourses.length === 0 ? 0.5 : 1, cursor: selectedCourses.length === 0 || isPending ? 'not-allowed' : 'pointer' }}
        >
          {isPending ? 'Submitting...' : `Register for ${selectedCourses.length} Selected Course(s)`}
        </button>
      </form>
    </div>
  )
}
