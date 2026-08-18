'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'

import { Role } from '@prisma/client'

export async function createUser(formData: FormData) {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  if (!token) return { error: "Unauthorized" }

  const adminUser = await prisma.user.findUnique({ where: { id: token } })
  if (!adminUser || adminUser.role !== 'ADMIN') return { error: "Forbidden" }

  const name = formData.get('name') as string
  const studentId = formData.get('studentId') as string
  const password = formData.get('password') as string
  const role = formData.get('role') as Role
  const program = formData.get('program') as string
  const level = formData.get('level') ? parseInt(formData.get('level') as string) : null
  const advisorId = formData.get('advisorId') as string

  if (!name || !studentId || !password || !role) {
    return { error: "Name, ID, Password, and Role are required." }
  }

  try {
    const createdUser = await prisma.user.create({
      data: {
        name,
        studentId,
        password,
        role,
        program: role === 'STUDENT' ? program : null,
        level: role === 'STUDENT' ? level : null,
        advisorId: (role === 'STUDENT' && advisorId) ? advisorId : null
      }
    })
    
    await prisma.activityLog.create({
      data: {
        type: 'USER',
        user: adminUser.name,
        target: createdUser.name,
        action: `Created new ${role.toLowerCase()} account`
      }
    })
    
    revalidatePath('/admin')
    return { success: true }
  } catch (error: any) {
    console.error("Create User Error:", error)
    if (error.code === 'P2002') {
      return { error: "A user with this ID already exists." }
    }
    return { error: "Failed to create user." }
  }
}

export async function deleteUser(userId: string) {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  if (!token) return { error: "Unauthorized" }

  const adminUser = await prisma.user.findUnique({ where: { id: token } })
  if (!adminUser || adminUser.role !== 'ADMIN') return { error: "Forbidden" }

  try {
    // Delete their registrations first (since SQLite might not cascade automatically depending on PRAGMA)
    await prisma.registration.deleteMany({
      where: { studentId: userId }
    })

    const deletedUser = await prisma.user.delete({
      where: { id: userId }
    })
    
    await prisma.activityLog.create({
      data: {
        type: 'USER',
        user: adminUser.name,
        target: deletedUser.name,
        action: 'Deleted user account'
      }
    })
    
    revalidatePath('/admin')
    return { success: true }
  } catch (error: any) {
    console.error("Delete Error:", error)
    return { error: "Failed to delete user." }
  }
}
