'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function updateSettings(data: FormData) {
  try {
    const registrationOpen = data.get('registrationOpen') === 'on'
    const advisorApprovalsOpen = data.get('advisorApprovalsOpen') === 'on'
    const activeSemester = data.get('activeSemester') as string
    const maxCreditsPerSemester = parseInt(data.get('maxCreditsPerSemester') as string)

    await prisma.systemSettings.upsert({
      where: { id: 'global' },
      update: {
        registrationOpen,
        advisorApprovalsOpen,
        activeSemester,
        maxCreditsPerSemester
      },
      create: {
        id: 'global',
        registrationOpen,
        advisorApprovalsOpen,
        activeSemester,
        maxCreditsPerSemester
      }
    })

    // Create an audit log
    await prisma.activityLog.create({
      data: {
        type: 'SETTINGS',
        user: 'System Admin',
        target: 'System Settings',
        action: 'Updated global configuration'
      }
    })

    revalidatePath('/admin/settings')
    return { success: true }
  } catch (error: any) {
    console.error('Update Settings Error:', error)
    return { error: 'Failed to update system settings.' }
  }
}
