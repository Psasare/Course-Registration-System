import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import styles from '../layout.module.css'
import Link from 'next/link'

export default async function AdvisorDashboard() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  
  if (!token) {
    redirect('/')
  }
  
  const user = await prisma.user.findUnique({ 
    where: { id: token },
    include: { coursesTaught: true }
  })
  
  if (!user || user.role !== 'ADVISOR') {
    redirect('/')
  }

  // Fetch all students assigned to this advisor, including their registrations and the specific courses
  const students = await prisma.user.findMany({
    where: { advisorId: user.id, role: 'STUDENT' },
    include: {
      registrations: {
        include: { course: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  })

  // Calculate some stats for the header
  const totalAdvisees = students.length
  let totalPendingApprovals = 0
  students.forEach(student => {
    totalPendingApprovals += student.registrations.filter(r => r.status === 'PENDING').length
  })

  return (
    <div className="animate-spring">
      <div className={styles.pageHeader}>
        <h1>Advisor Overview</h1>
        <p>Manage your assigned students and course approvals.</p>
      </div>

      <div className="bento-grid">
        <div className="bento-item glass-panel">
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Pending Course Approvals</h3>
          <p className="display-text" style={{ color: totalPendingApprovals > 0 ? 'var(--warning)' : 'var(--text-primary)' }}>
            {totalPendingApprovals}
          </p>
          <p style={{ marginTop: '0.5rem', fontWeight: 500 }}>Total courses awaiting review</p>
        </div>

        <div className="bento-item glass-panel">
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Total Advisees</h3>
          <p className="display-text">{totalAdvisees}</p>
          <p style={{ marginTop: '0.5rem', fontWeight: 500 }}>Students assigned to you</p>
        </div>

        {user.coursesTaught && user.coursesTaught.length > 0 && (
          <div className="bento-item glass-panel" style={{ gridColumn: '1 / -1' }}>
            <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              Your Assigned Courses
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {user.coursesTaught.map(course => (
                <div key={course.id} style={{ padding: '1.25rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--brand-primary)', fontSize: '1.1rem' }}>{course.code}</span>
                    <span className="badge" style={{ background: 'var(--brand-accent)', color: '#000' }}>{course.credits} Credits</span>
                  </div>
                  <p style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{course.title}</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span>Level {course.level}</span>
                    <span>•</span>
                    <span>Semester {course.semester}</span>
                    <span>•</span>
                    <span>{course.type}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bento-item glass-panel" style={{ gridColumn: '1 / -1', background: 'var(--brand-primary-dark)', color: '#fff' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.5rem' }}>Ready to review courses?</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)' }}>
              Check your advisee roster or start approving pending course registrations.
            </p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Link href="/advisor/approvals" className="btn btn-primary" style={{ background: 'var(--brand-accent)', color: '#000' }}>
                Review Approvals
              </Link>
              <Link href="/advisor/roster" className="btn btn-secondary" style={{ border: '1px solid rgba(255,255,255,0.3)', color: '#fff', background: 'transparent' }}>
                View Roster
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
