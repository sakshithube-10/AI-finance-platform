'use server'

import { createUser, getUserByEmail, verifyPassword, createSession, deleteSession } from '@/lib/auth'
import { redirect } from 'next/navigation'

export async function registerAction(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string
  
  if (!email || !password || !name) {
    return { error: 'All fields are required' }
  }
  
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters' }
  }
  
  const existingUser = await getUserByEmail(email)
  if (existingUser) {
    return { error: 'Email already registered' }
  }
  
  const user = await createUser(email, password, name)
  if (!user) {
    return { error: 'Failed to create account' }
  }
  
  await createSession(user.id)
  redirect('/dashboard')
}

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  
  if (!email || !password) {
    return { error: 'Email and password are required' }
  }
  
  const user = await getUserByEmail(email)
  if (!user) {
    return { error: 'Invalid email or password' }
  }
  
  const isValid = await verifyPassword(password, user.password_hash)
  if (!isValid) {
    return { error: 'Invalid email or password' }
  }
  
  await createSession(user.id)
  redirect('/dashboard')
}

export async function logoutAction() {
  await deleteSession()
  redirect('/login')
}
