import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import styles from '../layout.module.css'
import Link from 'next/link'

export default async function StudentDashboard({ searchParams }: { searchParams: Promise<{ semester?: string }> }) {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value

  if (!token) {
    redirect('/')
  }

  const user = await prisma.user.findUnique({ where: { id: token } })

  if (!user || user.role !== 'STUDENT') {
    redirect('/')
  }

  const { semester } = await searchParams
  const activeSemester = semester ? parseInt(semester) : 1
  const semesterString = activeSemester === 1 ? 'First Semester 2026/2027' : 'Second Semester 2026/2027'

  const existingRegistrations = await prisma.registration.findMany({
    where: { studentId: user.id, semester: semesterString },
    include: { course: true }
  })

  const registeredCredits = existingRegistrations.reduce((acc, reg) => acc + reg.course.credits, 0)
  const settings = await prisma.systemSettings.findUnique({ where: { id: 'global' } })
  const maxCredits = settings?.maxCreditsPerSemester || 21
  const registrationOpen = settings?.registrationOpen ?? true

  const approvedRegistrations = existingRegistrations.filter(r => r.status === 'APPROVED')
  const pendingRegistrations = existingRegistrations.filter(r => r.status === 'PENDING')

  return (
    <div className="animate-spring">
      <div className={styles.pageHeader}>
        <h1>Welcome, {user.name.split(' ')[0]}</h1>
        <p>Here is your academic overview for {semesterString}.</p>
      </div>

      <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
        <Link
          href="?semester=1"
          className={`btn ${activeSemester === 1 ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
        >
          First Semester
        </Link>
        <Link
          href="?semester=2"
          className={`btn ${activeSemester === 2 ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
        >
          Second Semester
        </Link>
      </div>

      <div className="bento-grid">

        <div className="bento-item glass-panel">
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Current Status</h3>
          <p className="display-text" style={{ color: 'var(--success)' }}>Active</p>
          <p style={{ marginTop: '0.5rem', fontWeight: 600 }}>Level {user.level} - {user.program}</p>
        </div>

        <div className="bento-item glass-panel">
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Credits Registered</h3>
          <p className="display-text">{registeredCredits}<span style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>/{maxCredits}</span></p>
          <div style={{ marginTop: '1rem', background: 'var(--border-color)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min((registeredCredits / maxCredits) * 100, 100)}%`, background: registeredCredits > maxCredits ? 'var(--danger)' : 'var(--brand-primary)', height: '100%', transition: 'width 0.5s ease' }}></div>
          </div>
        </div>

        <div className="bento-item glass-panel" style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <h3>Semester Progress</h3>
            <Link href="/student/records" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
              View Full Records
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ padding: '1.5rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <h4 style={{ fontSize: '2rem', color: 'var(--success)', marginBottom: '0.5rem' }}>{approvedRegistrations.length}</h4>
              <p style={{ color: 'var(--text-secondary)' }}>Approved Courses</p>
            </div>
            <div style={{ padding: '1.5rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
              <h4 style={{ fontSize: '2rem', color: 'var(--brand-accent)', marginBottom: '0.5rem' }}>{pendingRegistrations.length}</h4>
              <p style={{ color: 'var(--text-secondary)' }}>Pending Approval</p>
            </div>
          </div>

          {approvedRegistrations.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Your Approved Courses</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {approvedRegistrations.map(reg => (
                  <div key={reg.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', padding: '1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid var(--success)' }}>
                    <div>
                      <span style={{ fontWeight: 600, color: 'var(--brand-primary)', display: 'block' }}>{reg.course.code}</span>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{reg.course.title}</span>
                    </div>
                    <span style={{ fontWeight: 600 }}>{reg.course.credits} Credits</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', padding: '2rem', background: registrationOpen ? 'var(--brand-primary-dark)' : 'var(--bg-primary)', color: registrationOpen ? '#fff' : 'var(--text-secondary)', borderRadius: 'var(--radius-md)', border: registrationOpen ? 'none' : '1px solid var(--border-color)' }}>
            <h3 style={{ marginBottom: '1rem' }}>
              {registrationOpen ? 'Ready to select more courses?' : 'Registration is currently closed.'}
            </h3>
            <p style={{ marginBottom: '1.5rem', color: registrationOpen ? 'rgba(255,255,255,0.7)' : 'var(--text-secondary)' }}>
              {registrationOpen
                ? 'Browse the catalog and submit your courses for advisor approval.'
                : 'The system administrator has closed the registration window. Check back later.'}
            </p>
            {registrationOpen && (
              <Link href="/student/registration" className="btn btn-primary" style={{ background: 'var(--brand-accent)', color: '#000' }}>
                Go to Registration
              </Link>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
