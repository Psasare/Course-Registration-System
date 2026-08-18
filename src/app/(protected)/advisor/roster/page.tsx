import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import styles from '../../layout.module.css'

export default async function AdviseeRosterPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  
  if (!token) {
    redirect('/')
  }
  
  const user = await prisma.user.findUnique({ where: { id: token } })
  
  if (!user || user.role !== 'ADVISOR') {
    redirect('/')
  }

  // Fetch all students assigned to this advisor, including their registrations to count credits
  const students = await prisma.user.findMany({
    where: { advisorId: user.id, role: 'STUDENT' },
    include: {
      registrations: {
        include: { course: true },
      }
    },
    orderBy: { name: 'asc' }
  })

  return (
    <div className="animate-spring">
      <div className={styles.pageHeader}>
        <h1>Advisee Roster</h1>
        <p>Overview of all students currently assigned to you for academic advising.</p>
      </div>

      {students.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem' }}>You have no students assigned to your roster yet.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {students.map(student => {
            const registeredCredits = student.registrations.reduce((acc, reg) => acc + reg.course.credits, 0)
            const approvedCredits = student.registrations.filter(r => r.status === 'APPROVED').reduce((acc, reg) => acc + reg.course.credits, 0)

            return (
              <div key={student.id} className="bento-item glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-primary-light))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>{student.name}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>ID: {student.studentId}</p>
                  </div>
                </div>
                
                <div style={{ background: 'var(--bg-primary)', padding: '1rem', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Level:</span>
                    <span style={{ fontWeight: 600 }}>{student.level || 100}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Program:</span>
                    <span style={{ fontWeight: 600, textAlign: 'right' }}>{student.program}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Approved Credits:</span>
                    <span style={{ fontWeight: 600, color: 'var(--success)' }}>{approvedCredits} / {registeredCredits} Total</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
