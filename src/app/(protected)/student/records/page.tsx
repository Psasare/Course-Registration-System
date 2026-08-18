import prisma from '@/lib/prisma'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { CheckCircle2, Clock, XCircle } from 'lucide-react'
import PrintButton from '../../../components/PrintButton'

export default async function AcademicRecordsPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  
  if (!token) {
    redirect('/')
  }
  
  const user = await prisma.user.findUnique({ where: { id: token } })
  
  if (!user || user.role !== 'STUDENT') {
    redirect('/')
  }

  // Fetch all historical registrations
  const existingRegistrations = await prisma.registration.findMany({
    where: { studentId: user.id },
    include: { course: true },
    orderBy: { createdAt: 'desc' }
  })

  // Group by semester
  const groupedRegistrations: Record<string, typeof existingRegistrations> = {}
  existingRegistrations.forEach(reg => {
    if (!groupedRegistrations[reg.semester]) {
      groupedRegistrations[reg.semester] = []
    }
    groupedRegistrations[reg.semester].push(reg)
  })

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'APPROVED': return <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
      case 'REJECTED': return <XCircle size={18} style={{ color: 'var(--danger)' }} />
      default: return <Clock size={18} style={{ color: 'var(--brand-accent-dark)' }} />
    }
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'APPROVED': return 'var(--success)'
      case 'REJECTED': return 'var(--danger)'
      default: return 'var(--brand-accent-dark)'
    }
  }

  return (
    <div className="animate-spring">
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--brand-primary)' }}>Academic Records</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Track the status of your course registrations and academic history.</p>
        </div>
        <PrintButton label="Print Proof of Registration" icon="filedown" />
      </div>

      {/* Student Details Header (Crucial for Printed PDF) */}
      <img src="/university-logo.png" alt="University Logo" className="print-only-logo" />
      
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--brand-primary)', marginBottom: '0.25rem' }}>Official Proof of Registration</h2>
            <p style={{ color: 'var(--text-secondary)' }}>University of Ghana Course Registration System</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Date Generated</p>
            <p style={{ color: 'var(--text-secondary)' }}>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Student Name</p>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{user.name}</p>
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Student ID</p>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{user.studentId || 'N/A'}</p>
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Academic Program</p>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{user.program || 'N/A'}</p>
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Level</p>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.1rem' }}>{user.level ? `Level ${user.level}` : 'N/A'}</p>
          </div>
        </div>
      </div>

      {Object.keys(groupedRegistrations).length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem' }}>No registration records found.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {Object.entries(groupedRegistrations).map(([semester, registrations]) => (
            <div key={semester} className="glass-panel" style={{ padding: '2rem' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{semester}</h2>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Code</th>
                      <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Title</th>
                      <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Credits</th>
                      <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Type</th>
                      <th style={{ padding: '0.75rem 0.5rem', fontWeight: 600 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map(reg => (
                      <tr key={reg.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '0.75rem 0.5rem', fontWeight: 600, color: 'var(--brand-primary)' }}>{reg.course.code}</td>
                        <td style={{ padding: '0.75rem 0.5rem' }}>{reg.course.title}</td>
                        <td style={{ padding: '0.75rem 0.5rem' }}>{reg.course.credits}</td>
                        <td style={{ padding: '0.75rem 0.5rem' }}>
                          <span className={`badge ${reg.course.type === 'CORE' ? 'badge-core' : 'badge-elective'}`}>
                            {reg.course.type}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem 0.5rem' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: 600, color: getStatusColor(reg.status), background: 'var(--bg-secondary)', padding: '0.25rem 0.5rem', borderRadius: '1rem', border: '1px solid var(--border-color)' }}>
                            {getStatusIcon(reg.status)}
                            {reg.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
