'use server'

import { eq, and } from 'drizzle-orm'
import { db } from '../../db'
import { blocked_users } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'

export async function blockUser(targetUserId: string) {
  const session = await getSession()
  if (!session) return redirect('/friends')

  if (targetUserId === session.user.id) return redirect('/friends')

  const existing = await db.query.blocked_users.findFirst({
    where: and(
      eq(blocked_users.blockerId, session.user.id),
      eq(blocked_users.blockedId, targetUserId)
    ),
  })

  if (existing) return redirect('/friends')

  await db.insert(blocked_users).values({
    id: generateId(),
    blockerId: session.user.id,
    blockedId: targetUserId,
    createdAt: new Date(),
  })

  redirect('/friends')
}

export async function unblockUser(targetUserId: string) {
  const session = await getSession()
  if (!session) return redirect('/friends')

  await db
    .delete(blocked_users)
    .where(
      and(
        eq(blocked_users.blockerId, session.user.id),
        eq(blocked_users.blockedId, targetUserId)
      )
    )

  redirect('/friends')
}

export async function isUserBlocked(targetUserId: string) {
  const session = await getSession()
  if (!session) return false

  const existing = await db.query.blocked_users.findFirst({
    where: and(
      eq(blocked_users.blockerId, session.user.id),
      eq(blocked_users.blockedId, targetUserId)
    ),
  })

  return !!existing
}

export async function getBlockedUsers() {
  const session = await getSession()
  if (!session) return []

  const result = await db.query.blocked_users.findMany({
    where: eq(blocked_users.blockerId, session.user.id),
    with: {
      blocked: true,
    },
    orderBy: (b, { desc }) => desc(b.createdAt),
  })

  return result.map((b) => b.blocked).filter(Boolean)
}
