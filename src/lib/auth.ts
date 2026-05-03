import { eq } from 'drizzle-orm'
import { sessions, users, User } from '../db/schema'
import { db } from '../db'
import { cookies } from 'next/headers'
import crypto from 'crypto'

const SESSION_EXPIRY_MS = 1000 * 60 * 60 * 24 * 30

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const computedHash = await hashPassword(password)
  return computedHash === hash
}

export function generateId(): string {
  return crypto.randomBytes(16).toString('hex')
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

export async function createSession(userId: string): Promise<string> {
  const token = generateToken()
  const session = {
    id: generateId(),
    userId,
    token,
    expiresAt: new Date(Date.now() + SESSION_EXPIRY_MS),
  }

  await db.insert(sessions).values(session)
  return token
}

export async function getSession(): Promise<{ user: User; session: typeof sessions.$inferSelect } | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value

  if (!token) return null

  const sessionRow = await db.query.sessions.findFirst({
    where: eq(sessions.token, token),
  })

  if (!sessionRow) return null

  if (sessionRow.expiresAt < new Date()) {
    await db.delete(sessions).where(eq(sessions.id, sessionRow.id))
    return null
  }

  const user = await db.query.users.findFirst({
    where: eq(users.id, sessionRow.userId),
  })

  if (!user) return null

  return { user, session: sessionRow }
}

export async function deleteSession(token: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.token, token))
}
