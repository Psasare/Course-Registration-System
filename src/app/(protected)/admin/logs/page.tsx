import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import styles from '../../layout.module.css'
import { AlertTriangle, UserPlus, BookOpen, CheckCircle, Settings, ShieldAlert } from 'lucide-react'

export default async function ActivityLogsPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  
  if (!token) {
    redirect('/')
  }
  
  const user = await prisma.user.findUnique({ where: { id: token } })
  
  if (!user || user.role !== 'ADMIN') {
    redirect('/')
  }

  // Fetch real logs from the DB
  const dbLogs = await prisma.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50 // Fetch the latest 50 logs
  })

  // Helper to map log types to UI elements
  const getLogMeta = (type: string) => {
    switch (type) {
      case 'APPROVAL': return { icon: CheckCircle, color: 'var(--success)' }
      case 'REGISTRATION': return { icon: BookOpen, color: 'var(--brand-primary)' }
      case 'USER': return { icon: UserPlus, color: 'var(--brand-accent-dark)' }
      case 'SETTINGS': return { icon: Settings, color: 'var(--text-secondary)' }
      case 'SECURITY': return { icon: ShieldAlert, color: 'var(--danger)' }
      default: return { icon: Settings, color: 'var(--text-secondary)' }
    }
  }

  return (
    <div className="animate-spring">
      <div className={styles.pageHeader}>
        <h1>Activity Logs</h1>
        <p>Monitor system events, user actions, and security alerts.</p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.25rem' }}>Recent Activity</h3>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge" style={{ cursor: 'pointer', background: 'var(--brand-primary)', color: 'white' }}>All Events</span>
            <span className="badge" style={{ cursor: 'pointer' }}>Security</span>
            <span className="badge" style={{ cursor: 'pointer' }}>Registrations</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {dbLogs.length === 0 && (
            <p style={{ color: 'var(--text-secondary)' }}>No activity logs found.</p>
          )}
          {dbLogs.map((log) => {
            const meta = getLogMeta(log.type)
            const Icon = meta.icon
            return (
              <div key={log.id} style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: meta.color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: 'var(--shadow-sm)' }}>
                  <Icon size={20} />
                </div>
                <div style={{ flex: 1, background: 'var(--bg-primary)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{log.user}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {log.createdAt.toLocaleString()}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-primary)' }}>{log.action}</span>
                  </p>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: meta.color }}>Target: {log.target}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
