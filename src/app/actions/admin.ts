'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'

import { CourseType } from '@prisma/client'

export async function createCourse(formData: FormData) {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  
  if (!token) return { error: "Unauthorized" }

  // Simple admin verification
  const user = await prisma.user.findUnique({ where: { id: token } })
  console.log("createCourse token:", token, "user:", user)
  if (!user || user.role !== 'ADMIN') {
    console.log("Forbidden triggered. user is:", user)
    return { error: `Forbidden: You are logged in as ${user?.role || 'Unknown'}.` }
  }

  const code = formData.get('code') as string
  const title = formData.get('title') as string
  const credits = parseInt(formData.get('credits') as string)
  const level = parseInt(formData.get('level') as string)
  const type = formData.get('type') as CourseType
  const program = formData.get('program') as string
  const semester = parseInt(formData.get('semester') as string)
  const lecturerId = formData.get('lecturerId') as string

  if (!code || !title || !credits || !level || !type || !program || !semester) {
    return { error: "All fields are required." }
  }

  try {
    await prisma.course.create({
      data: {
        code,
        title,
        credits,
        level,
        type,
        program,
        semester,
        lecturerId: lecturerId || null
      }
    })
    
    await prisma.activityLog.create({
      data: {
        type: 'SETTINGS',
        user: user.name,
        target: code,
        action: 'Created new course in catalog'
      }
    })
    
    revalidatePath('/admin')
    revalidatePath('/student') // Also revalidate student portal so they see the new course
    return { success: true }
  } catch (error: any) {
    console.error("Create Course Error:", error)
    if (error.code === 'P2002') {
      return { error: "A course with this code already exists." }
    }
    return { error: `Database Error: ${error.message || JSON.stringify(error)}` }
  }
}

export async function deleteCourse(courseId: string) {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  if (!token) return { error: "Unauthorized" }

  const user = await prisma.user.findUnique({ where: { id: token } })
  if (!user || user.role !== 'ADMIN') return { error: "Forbidden" }

  try {
    const deleted = await prisma.course.delete({
      where: { id: courseId }
    })
    
    await prisma.activityLog.create({
      data: {
        type: 'SETTINGS',
        user: user.name,
        target: deleted.code,
        action: 'Deleted course from catalog'
      }
    })
    
    revalidatePath('/admin')
    revalidatePath('/student')
    return { success: true }
  } catch (error: any) {
    console.error("Delete Error:", error)
    return { error: "Failed to delete course. It may have active registrations." }
  }
}

export async function updateUser(userId: string, formData: FormData) {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  if (!token) return { error: "Unauthorized" }

  const adminUser = await prisma.user.findUnique({ where: { id: token } })
  if (!adminUser || adminUser.role !== 'ADMIN') return { error: "Forbidden" }

  const program = formData.get('program') as string
  const levelStr = formData.get('level') as string
  const level = levelStr ? parseInt(levelStr) : null
  const advisorId = formData.get('advisorId') as string

  try {
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        program: program || undefined,
        level: level,
        advisorId: advisorId || null
      }
    })
    
    await prisma.activityLog.create({
      data: {
        type: 'USER',
        user: adminUser.name,
        target: updatedUser.name,
        action: 'Updated user profile'
      }
    })
    
    revalidatePath('/admin')
    return { success: true }
  } catch (error: any) {
    console.error("Update User Error:", error)
    return { error: "Failed to update user." }
  }
}
