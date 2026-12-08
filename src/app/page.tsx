'use client'

import { useState } from 'react'
import Image from 'next/image'
import { GraduationCap, UserCheck, Settings } from 'lucide-react'
import LoginForm from '@/components/auth/LoginForm'
import styles from './page.module.css'

type Role = 'Student' | 'Advisor' | 'Admin' | null

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<Role>(null)

  return (
    <div className={styles.pageContainer}>
      
      {/* Background Blobs */}
      <div className={`${styles.blob} ${styles.blob1}`}></div>
      <div className={`${styles.blob} ${styles.blob2}`}></div>

      <div className={`${styles.contentWrapper} animate-blur`}>
        
        {!selectedRole ? (
          // ROLE SELECTION SCREEN
          <div className="animate-spring" style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className={styles.headerText}>
              <div className={styles.logoWrapper}>
                <Image src="/university-logo.png" alt="University of Ghana Logo" width={200} height={200} style={{ objectFit: 'contain' }} priority unoptimized />
              </div>
              <h1>University of Ghana</h1>
              <p>Select your portal access level</p>
            </div>

            <div className={styles.roleGrid}>
              <div className={styles.roleCard} onClick={() => setSelectedRole('Student')}>
                <div className={styles.roleIcon}><GraduationCap size={40} strokeWidth={1.5} /></div>
                <h3>Student</h3>
                <p>Access courses, grades & registration</p>
              </div>

              <div className={styles.roleCard} onClick={() => setSelectedRole('Advisor')}>
                <div className={styles.roleIcon}><UserCheck size={40} strokeWidth={1.5} /></div>
                <h3>Course Advisor</h3>
                <p>Manage students & approvals</p>
              </div>

              <div className={styles.roleCard} onClick={() => setSelectedRole('Admin')}>
                <div className={styles.roleIcon}><Settings size={40} strokeWidth={1.5} /></div>
                <h3>Administrator</h3>
                <p>System configuration & catalog</p>
              </div>
            </div>
          </div>
        ) : (
          // LOGIN SCREEN FOR SELECTED ROLE
          <div className={`${styles.loginModeContainer} animate-spring`}>
            
            <div className={styles.loginBranding}>
              <div className={styles.brandLogo}>
                <Image src="/university-logo.png" alt="UG Logo" width={280} height={280} style={{ objectFit: 'contain' }} priority unoptimized />
              </div>
              <div className={styles.brandMessage}>
                <h2>{selectedRole} Portal</h2>
                <p>Sign in to access your customized dashboard and university resources.</p>
              </div>
            </div>

            <div className={styles.loginFormSection}>
              <button className={styles.backBtn} onClick={() => setSelectedRole(null)}>
                ← Back to roles
              </button>
              
              <div className={styles.loginHeader}>
                <h2>Welcome Back</h2>
                <p>Please enter your credentials to sign in.</p>
              </div>

              <LoginForm styles={styles} role={selectedRole} />
              
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
