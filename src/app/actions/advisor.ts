'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'

export async function approveCourse(registrationId: string) {
  const settings = await prisma.systemSettings.findUnique({ where: { id: 'global' } })
  if (settings && !settings.advisorApprovalsOpen) {
    return { success: false, error: 'Advisor approvals are currently disabled.' }
  }

  try {
    const reg = await prisma.registration.update({
      where: { id: registrationId },
      data: { status: 'APPROVED' },
      include: { course: true, student: true }
    })
    
    const cookieStore = await cookies()
    const token = cookieStore.get('auth_token')?.value
    let advisorName = 'System'
    if (token) {
      const user = await prisma.user.findUnique({ where: { id: token } })
      if (user) advisorName = user.name
    }

    await prisma.activityLog.create({
      data: {
        type: 'APPROVAL',
        user: advisorName,
        target: `${reg.student.name} (${reg.course.code})`,
        action: 'Approved course registration'
      }
    })
    
    // Refresh the advisor dashboard data
    revalidatePath('/advisor')
    
    return { success: true, message: 'Course approved successfully.' }
  } catch (error) {
    console.error('Approval error:', error)
    return { success: false, error: 'Failed to approve course.' }
  }
}

export async function rejectCourse(registrationId: string) {
  const settings = await prisma.systemSettings.findUnique({ where: { id: 'global' } })
  if (settings && !settings.advisorApprovalsOpen) {
    return { success: false, error: 'Advisor approvals are currently disabled.' }
  }

  try {
    const reg = await prisma.registration.update({
      where: { id: registrationId },
      data: { status: 'REJECTED' },
      include: { course: true, student: true }
    })
    
    const cookieStore = await cookies()
    const token = cookieStore.get('auth_token')?.value
    let advisorName = 'System'
    if (token) {
      const user = await prisma.user.findUnique({ where: { id: token } })
      if (user) advisorName = user.name
    }

    await prisma.activityLog.create({
      data: {
        type: 'APPROVAL',
        user: advisorName,
        target: `${reg.student.name} (${reg.course.code})`,
        action: 'Rejected course registration'
      }
    })
    
    revalidatePath('/advisor')
    
    return { success: true, message: 'Course rejected.' }
  } catch (error) {
    console.error('Rejection error:', error)
    return { success: false, error: 'Failed to reject course.' }
  }
}
