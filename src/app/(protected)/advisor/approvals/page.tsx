import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import styles from '../../layout.module.css'
import AdvisorStudentCard from '@/components/advisor/AdvisorStudentCard'

export default async function CourseApprovalsPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  
  if (!token) {
    redirect('/')
  }
  
  const user = await prisma.user.findUnique({ where: { id: token } })
  
  if (!user || user.role !== 'ADVISOR') {
    redirect('/')
  }

  // Fetch all students assigned to this advisor
  const allStudents = await prisma.user.findMany({
    where: { 
      advisorId: user.id, 
      role: 'STUDENT'
    },
    include: {
      registrations: {
        include: { course: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  })

  // Filter students who have at least one PENDING registration
  const students = allStudents.filter(student => 
    student.registrations.some(r => r.status === 'PENDING')
  )

  // Calculate total pending across all these students
  let totalPendingApprovals = 0
  students.forEach(student => {
    totalPendingApprovals += student.registrations.filter(r => r.status === 'PENDING').length
  })

  return (
    <div className="animate-spring">
      <div className={styles.pageHeader}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>Course Approvals</h1>
            <p>Review and approve pending course registrations for your advisees.</p>
          </div>
          <div style={{ background: 'var(--brand-primary)', padding: '1rem 1.5rem', borderRadius: 'var(--radius-lg)', color: 'white', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, display: 'block', lineHeight: 1 }}>{totalPendingApprovals}</span>
            <span style={{ fontSize: '0.8rem', opacity: 0.9 }}>Pending</span>
          </div>
        </div>
      </div>
      
      {students.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>All caught up!</h3>
          <p style={{ color: 'var(--text-secondary)' }}>There are currently no pending course approvals in your queue.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {students.map(student => (
            <AdvisorStudentCard key={student.id} student={student} />
          ))}
        </div>
      )}
    </div>
  )
}
