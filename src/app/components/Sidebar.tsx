'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '../actions/auth'
import { LayoutDashboard, Settings, Activity, BookOpen, GraduationCap, Users, LogOut, Menu, X, ChevronRight } from 'lucide-react'
import styles from '../(protected)/layout.module.css'
import ThemeToggle from './ThemeToggle'

export default function Sidebar({ user }: { user: any }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const pathname = usePathname()

  const adminLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
    { name: 'System Settings', icon: Settings, href: '/admin/settings' },
    { name: 'Activity Logs', icon: Activity, href: '/admin/logs' },
  ]

  const studentLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/student' },
    { name: 'Registration', icon: BookOpen, href: '/student/registration' },
    { name: 'Academic Record', icon: GraduationCap, href: '/student/records' },
  ]

  const advisorLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/advisor' },
    { name: 'Advisee Roster', icon: Users, href: '/advisor/roster' },
    { name: 'Course Approvals', icon: BookOpen, href: '/advisor/approvals' },
  ]

  const links = user.role === 'ADMIN' ? adminLinks : user.role === 'STUDENT' ? studentLinks : advisorLinks

  return (
    <>
      {/* Mobile Top Bar */}
      <div className={styles.mobileTopBar}>
        <button onClick={() => setIsMobileOpen(true)} className={styles.hamburger}>
          <Menu size={24} />
        </button>
        <div className={styles.mobileBrand}>
          <Image src="/university-logo.png" alt="UG Logo" width={32} height={32} style={{ objectFit: 'contain' }} unoptimized priority />
          <span className={styles.mobileTitle}>Course Portal</span>
        </div>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isMobileOpen && (
        <div className={styles.mobileOverlay} onClick={() => setIsMobileOpen(false)} />
      )}

      {/* Sidebar Navigation */}
      <aside className={`${styles.sidebar} ${isMobileOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarHeader}>
          <div className={styles.sidebarBrand}>
            <div className={styles.logoCircle}>
              <Image src="/university-logo.png" alt="UG Logo" width={48} height={48} style={{ objectFit: 'contain' }} unoptimized priority />
            </div>
            <div>
              <h1 className={styles.portalTitle}>Course Portal</h1>
              <p className={styles.portalRole}>{user.role}</p>
            </div>
          </div>
          <button onClick={() => setIsMobileOpen(false)} className={styles.closeBtn}>
            <X size={24} />
          </button>
        </div>

        <nav className={styles.sidebarNav}>
          <ul className={styles.sidebarLinks}>
            {links.map((link) => {
              const Icon = link.icon
              const isRoot = link.href === '/admin' || link.href === '/student' || link.href === '/advisor'
              const isActive = isRoot ? pathname === link.href : (pathname === link.href || pathname.startsWith(`${link.href}/`))
              return (
                <li key={link.name}>
                  <Link href={link.href} className={`${styles.sidebarLink} ${isActive ? styles.activeLink : ''}`}>
                    <Icon size={20} className={styles.linkIcon} />
                    <span>{link.name}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>
              {user.name.charAt(0)}
            </div>
            <div className={styles.userDetails}>
              <p className={styles.userName}>{user.name}</p>
              <p className={styles.userId}>{user.role === 'STUDENT' ? `ID: ${user.studentId}` : 'Staff'}</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
            <form action={logout} style={{ flex: 1 }}>
              <button type="submit" className={styles.signOutBtn} style={{ width: '100%' }}>
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            </form>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  )
}
