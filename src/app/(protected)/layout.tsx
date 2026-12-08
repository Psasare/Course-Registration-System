import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import styles from './layout.module.css'

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value

  if (!token) {
    redirect('/')
  }

  const user = await prisma.user.findUnique({
    where: { id: token }
  })

  if (!user) {
    redirect('/')
  }

  return (
    <div className={styles.layoutContainer}>
      <Sidebar user={user} />
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  )
}
