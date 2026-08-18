import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import styles from '../../layout.module.css'
import SettingsForm from '../../../components/SettingsForm'

export default async function SystemSettingsPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  
  if (!token) {
    redirect('/')
  }
  
  const user = await prisma.user.findUnique({ where: { id: token } })
  
  if (!user || user.role !== 'ADMIN') {
    redirect('/')
  }

  // Fetch global settings, create default if they don't exist yet
  let settings = await prisma.systemSettings.findUnique({ where: { id: 'global' } })
  
  if (!settings) {
    settings = await prisma.systemSettings.create({
      data: {
        id: 'global',
        registrationOpen: true,
        advisorApprovalsOpen: true,
        activeSemester: 'First Semester 2026/2027',
        maxCreditsPerSemester: 21
      }
    })
  }

  return (
    <div className="animate-spring">
      <div className={styles.pageHeader}>
        <h1>System Settings</h1>
        <p>Configure global parameters for the course registration system.</p>
      </div>

      <SettingsForm settings={settings} />
    </div>
  )
}
