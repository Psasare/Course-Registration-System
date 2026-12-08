'use server'

import { cookies } from 'next/headers'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
  const studentId = formData.get('studentId') as string
  const password = formData.get('password') as string

  if (!studentId || !password) {
    return { error: 'Please enter both ID and password' }
  }

  const user = await prisma.user.findUnique({
    where: { studentId }
  })

  if (!user || user.password !== password) {
    return { error: 'Invalid credentials' }
  }

  // Set auth cookie
  const cookieStore = await cookies()
  cookieStore.set('auth_token', user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 // 1 day
  })

  // We return success so the client can optionally do something, 
  // but we also redirect immediately.
  if (user.role === 'STUDENT') {
    redirect('/student')
  } else if (user.role === 'ADVISOR') {
    redirect('/advisor')
  } else {
    redirect('/admin')
  }
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete('auth_token')
  redirect('/')
}
