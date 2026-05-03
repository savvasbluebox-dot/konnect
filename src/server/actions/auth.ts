'use server'

import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { users } from '../../db/schema'
import { hashPassword, verifyPassword, createSession, deleteSession, generateId } from '../../lib/auth'
import { signupSchema, signinSchema } from '../../lib/validators'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function signup(formData: FormData) {
  const data: Record<string, string> = {}
  for (const [key, value] of formData.entries()) {
    if (typeof value === 'string') data[key] = value
  }

  const result = signupSchema.safeParse(data)
  if (!result.success) {
    const errors = result.error.issues.map((e) => e.message)
    return redirect(`/signup?error=${encodeURIComponent(errors.join(', '))}`)
  }

  const { username, email, password } = result.data

  const existingUser = await db.query.users.findFirst({
    where: (u) => eq(u.email, email) || eq(u.username, username),
  })

  if (existingUser) {
    if (existingUser.email === email) {
      return redirect(`/signup?error=${encodeURIComponent('Email already in use')}`)
    }
    return redirect(`/signup?error=${encodeURIComponent('Username already taken')}`)
  }

  const passwordHash = await hashPassword(password)
  const id = generateId()

  await db.insert(users).values({
    id,
    username,
    email,
    passwordHash,
    createdAt: new Date(),
  })

  const token = await createSession(id)
  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })

  redirect('/')
}

export async function signin(formData: FormData) {
  const data: Record<string, string> = {}
  for (const [key, value] of formData.entries()) {
    if (typeof value === 'string') data[key] = value
  }

  const result = signinSchema.safeParse(data)
  if (!result.success) {
    const errors = result.error.issues.map((e) => e.message)
    return redirect(`/login?error=${encodeURIComponent(errors.join(', '))}`)
  }

  const { email, password } = result.data

  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  })

  if (!user) {
    return redirect(`/login?error=${encodeURIComponent('No account with that email')}`)
  }

  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) {
    return redirect(`/login?error=${encodeURIComponent('Incorrect password')}`)
  }

  const token = await createSession(user.id)
  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })

  redirect('/')
}

export async function signout() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  if (token) {
    await deleteSession(token)
  }
  cookieStore.delete('session')
  redirect('/login')
}
