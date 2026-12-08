import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import StudentRegistrationForm from '@/components/student/StudentRegistrationForm'

export default async function RegistrationPage({ searchParams }: { searchParams: Promise<{ semester?: string }> }) {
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

  const availableCourses = await prisma.course.findMany({
    where: { 
      level: user.level || 100,
      semester: activeSemester
    },
    orderBy: [
      { program: 'asc' },
      { code: 'asc' }
    ]
  })

  const semesterString = activeSemester === 1 ? 'First Semester 2026/2027' : 'Second Semester 2026/2027'
  const existingRegistrations = await prisma.registration.findMany({
    where: { studentId: user.id, semester: semesterString },
    include: { course: true }
  })

  let settings = await prisma.systemSettings.findUnique({ where: { id: 'global' } })
  if (!settings) {
    settings = {
      id: 'global',
      registrationOpen: true,
      advisorApprovalsOpen: true,
      activeSemester: 'First Semester 2026/2027',
      maxCreditsPerSemester: 21
    }
  }

  return (
    <div className="animate-spring">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--brand-primary)' }}>Course Registration</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Select your courses for the upcoming semester and submit them to your academic advisor.</p>
      </div>

      <StudentRegistrationForm 
        availableCourses={availableCourses} 
        existingRegistrations={existingRegistrations}
        activeSemester={activeSemester} 
        settings={settings}
      />
    </div>
  )
}
