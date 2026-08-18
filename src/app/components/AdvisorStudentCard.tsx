'use client'

import { useTransition, useState } from 'react'
import { approveCourse, rejectCourse } from '../actions/advisor'
import { CheckCircle, XCircle } from 'lucide-react'

// Define the type shapes expected by this component
type Course = {
  id: string
  code: string
  title: string
  credits: number
  type: string
}

type Registration = {
  id: string
  status: string
  semester: string
  course: Course
}

type Student = {
  id: string
  studentId: string | null
  name: string
  level: number | null
  registrations: Registration[]
}

export default function AdvisorStudentCard({ student }: { student: Student }) {
  const [isPending, startTransition] = useTransition()
  const [errorMsg, setErrorMsg] = useState('')

  const handleApprove = (regId: string) => {
    startTransition(async () => {
      setErrorMsg('')
      const result = await approveCourse(regId)
      if (!result.success) {
        setErrorMsg(result.error || 'Approval failed')
      }
    })
  }

  const handleReject = (regId: string) => {
    startTransition(async () => {
      setErrorMsg('')
      const result = await rejectCourse(regId)
      if (!result.success) {
        setErrorMsg(result.error || 'Rejection failed')
      }
    })
  }

  // Count pending courses for the badge
  const pendingCount = student.registrations.filter(r => r.status === 'PENDING').length

  return (
    <div style={{ 
      background: 'var(--glass-bg)', 
      backdropFilter: 'blur(24px)', 
      border: '1px solid var(--border-color)', 
      borderRadius: 'var(--radius-lg)', 
      padding: '1.5rem',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-primary-light))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 'bold' }}>
            {student.name.charAt(0)}
          </div>
          <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>{student.name}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>ID: {student.studentId} • Level {student.level}</p>
          </div>
        </div>
        {pendingCount > 0 && (
          <span style={{ background: 'var(--warning)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-pill)', fontSize: '0.85rem', fontWeight: 'bold' }}>
            {pendingCount} Pending
          </span>
        )}
      </div>

      {errorMsg && (
        <div style={{ padding: '0.75rem', background: 'var(--danger-light)', color: 'var(--danger)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {errorMsg}
        </div>
      )}

      {student.registrations.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', textAlign: 'center' }}>No courses registered for this semester.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {student.registrations.map(reg => (
            <div key={reg.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)' }}>
              <div>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{reg.course.code}: {reg.course.title}</h4>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span>{reg.course.credits} Credits</span> • 
                  <span style={{ color: reg.course.type === 'CORE' ? 'var(--brand-accent-dark)' : 'inherit' }}>{reg.course.type}</span> • 
                  <span>{reg.semester}</span>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ 
                  fontSize: '0.85rem', 
                  fontWeight: 'bold', 
                  padding: '0.25rem 0.5rem', 
                  borderRadius: 'var(--radius-pill)',
                  background: reg.status === 'APPROVED' ? 'var(--success)' : reg.status === 'REJECTED' ? 'var(--danger)' : 'var(--warning)',
                  color: 'white'
                }}>
                  {reg.status}
                </span>

                {reg.status === 'PENDING' && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => handleApprove(reg.id)}
                      disabled={isPending}
                      style={{ background: 'transparent', border: 'none', cursor: isPending ? 'wait' : 'pointer', color: 'var(--success)', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
                      title="Approve Course"
                    >
                      <CheckCircle size={24} />
                    </button>
                    <button 
                      onClick={() => handleReject(reg.id)}
                      disabled={isPending}
                      style={{ background: 'transparent', border: 'none', cursor: isPending ? 'wait' : 'pointer', color: 'var(--danger)', display: 'flex', alignItems: 'center', padding: '0.25rem' }}
                      title="Reject Course"
                    >
                      <XCircle size={24} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
