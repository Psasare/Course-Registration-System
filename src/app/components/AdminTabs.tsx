'use client'

import { useState } from 'react'
import AdminCourseManager from './AdminCourseManager'
import AdminUserManager from './AdminUserManager'

type Course = {
  id: string
  code: string
  title: string
  credits: number
  level: number
  type: string
  program: string
  semester: number
  lecturerId?: string | null
}

type User = {
  id: string
  name: string
  studentId: string | null
  role: string
  level: number | null
  program: string | null
  advisorId?: string | null
}

export default function AdminTabs({ courses, users, advisors }: { courses: Course[], users: User[], advisors: User[] }) {
  const [activeTab, setActiveTab] = useState<'courses' | 'users'>('courses')

  return (
    <div style={{ marginTop: '2rem' }}>
      <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', paddingBottom: '0.5rem' }}>
        <button 
          onClick={() => setActiveTab('courses')} 
          style={{ 
            background: 'transparent', 
            border: 'none', 
            fontSize: '1.1rem', 
            fontWeight: activeTab === 'courses' ? 700 : 500,
            color: activeTab === 'courses' ? 'var(--brand-primary)' : 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            borderBottom: activeTab === 'courses' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            transition: 'all 0.2s ease'
          }}
        >
          Manage Courses
        </button>
        <button 
          onClick={() => setActiveTab('users')} 
          style={{ 
            background: 'transparent', 
            border: 'none', 
            fontSize: '1.1rem', 
            fontWeight: activeTab === 'users' ? 700 : 500,
            color: activeTab === 'users' ? 'var(--brand-primary)' : 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            borderBottom: activeTab === 'users' ? '3px solid var(--brand-primary)' : '3px solid transparent',
            transition: 'all 0.2s ease'
          }}
        >
          Manage Users
        </button>
      </div>

      {activeTab === 'courses' && <AdminCourseManager initialCourses={courses} advisors={advisors} />}
      {activeTab === 'users' && <AdminUserManager users={users} advisors={advisors} />}
    </div>
  )
}
