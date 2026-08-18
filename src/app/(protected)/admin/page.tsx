import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import styles from '../layout.module.css'
import AdminCourseManager from '../../components/AdminCourseManager'
import AdminUserManager from '../../components/AdminUserManager'
import AdminTabs from '../../components/AdminTabs'

export default async function AdminDashboard() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  
  if (!token) {
    redirect('/')
  }
  
  const user = await prisma.user.findUnique({ where: { id: token } })
  
  if (!user || user.role !== 'ADMIN') {
    redirect('/')
  }

  // Fetch all courses for the catalog management
  const courses = await prisma.course.findMany({
    orderBy: [
      { level: 'asc' },
      { code: 'asc' }
    ]
  })

  // Fetch all users for User Management
  const users = await prisma.user.findMany({
    orderBy: { name: 'asc' }
  })
  const advisors = users.filter(u => u.role === 'ADVISOR')

  const totalRegistrations = await prisma.registration.count()

  // Calculate stats
  const totalCourses = courses.length
  const totalStudents = users.filter(u => u.role === 'STUDENT').length
  const totalAdvisors = advisors.length

  return (
    <div className="animate-spring">
      <div className={styles.pageHeader}>
        <h1>Admin Control Center</h1>
        <p>Manage the university course catalog and system configurations.</p>
      </div>

      <div className="bento-grid" style={{ marginBottom: '2rem' }}>
        <div className="bento-item glass-panel">
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>System Users</h3>
          <p className="display-text" style={{ color: 'var(--brand-primary)' }}>{totalStudents} <span style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 500, marginLeft: '0.5rem', fontFamily: 'Montserrat, sans-serif', letterSpacing: 'normal' }}>Students</span></p>
          <p style={{ marginTop: '0.5rem', fontWeight: 500 }}>{totalAdvisors} Advisors active</p>
        </div>

        <div className="bento-item glass-panel">
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Total Courses</h3>
          <p className="display-text">{totalCourses}</p>
          <p style={{ marginTop: '0.5rem', fontWeight: 500 }}>Across all levels</p>
        </div>

        <div className="bento-item glass-panel">
          <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Total Registrations</h3>
          <p className="display-text" style={{ color: 'var(--success)' }}>{totalRegistrations}</p>
          <p style={{ marginTop: '0.5rem', fontWeight: 500 }}>Processed by the system</p>
        </div>
      </div>

      <AdminTabs courses={courses} users={users} advisors={advisors} />

    </div>
  )
}
