'use server'

import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

import { RegistrationStatus } from '@prisma/client'

export async function submitRegistration(courseIds: string[], term: string = 'Fall 2026') {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value

  if (!token) return { error: "Unauthorized" }

  if (!courseIds || courseIds.length === 0) {
    return { error: "Please select at least one course to register." }
  }
  
  const settings = await prisma.systemSettings.findUnique({ where: { id: 'global' } })
  if (settings && !settings.registrationOpen) {
    return { error: "Course registration is currently closed." }
  }

  // Check max credits
  const maxCredits = settings?.maxCreditsPerSemester || 21
  const existingRegistrations = await prisma.registration.findMany({
    where: { studentId: token, semester: term },
    include: { course: true }
  })
  const currentCredits = existingRegistrations.reduce((acc, reg) => acc + reg.course.credits, 0)
  
  const selectedCourses = await prisma.course.findMany({
    where: { id: { in: courseIds } }
  })
  const newCredits = selectedCourses.reduce((acc, c) => acc + c.credits, 0)

  if (currentCredits + newCredits > maxCredits) {
    return { error: `Exceeds max credits (${maxCredits}). You currently have ${currentCredits} credits.` }
  }

  const registrations = courseIds.map(courseId => ({
    studentId: token,
    courseId,
    semester: term,
    status: 'PENDING' as RegistrationStatus
  }))

  try {
    // SQLite does not support createMany. We use a transaction instead.
    // To handle skipDuplicates manually, we can use create with an empty catch or upsert,
    // but the easiest robust way is a sequential loop with try/catch to ignore unique constraint errors.
    for (const reg of registrations) {
      try {
        await prisma.registration.create({ data: reg })
      } catch (e: any) {
        // Ignore unique constraint violation (P2002) to mimic skipDuplicates: true
        if (e.code !== 'P2002') throw e
      }
    }

    const user = await prisma.user.findUnique({ where: { id: token } })
    const userName = user ? user.name : 'Unknown Student'
    
    await prisma.activityLog.create({
      data: {
        type: 'REGISTRATION',
        user: userName,
        target: `${courseIds.length} course(s)`,
        action: 'Submitted course registration'
      }
    })
    
    revalidatePath('/student')
    return { success: true }
  } catch (error: any) {
    console.error("Registration Error:", error)
    return { error: "Failed to submit registration. Please try again." }
  }
}

export async function dropRegistration(registrationId: string) {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value
  if (!token) return { error: "Unauthorized" }

  try {
    const reg = await prisma.registration.findUnique({ where: { id: registrationId } })
    
    // Security check: Only allow dropping if it belongs to the student and is PENDING
    if (!reg || reg.studentId !== token || reg.status !== 'PENDING') {
      return { error: "Cannot drop this course. It may have already been approved." }
    }

    await prisma.registration.delete({
      where: { id: registrationId }
    })
    
    const user = await prisma.user.findUnique({ where: { id: token } })
    const userName = user ? user.name : 'Unknown Student'
    const course = await prisma.course.findUnique({ where: { id: reg.courseId } })
    
    await prisma.activityLog.create({
      data: {
        type: 'REGISTRATION',
        user: userName,
        target: course ? course.code : 'Unknown Course',
        action: 'Dropped pending registration'
      }
    })
    
    revalidatePath('/student')
    return { success: true }
  } catch (error: any) {
    console.error("Drop Error:", error)
    return { error: "Failed to drop course." }
  }
}
