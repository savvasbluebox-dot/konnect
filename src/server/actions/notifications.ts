'use server'

import { eq, and } from 'drizzle-orm'
import { db } from '../../db'
import { notifications } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'

export async function getNotifications() {
  const session = await getSession()
  if (!session) return redirect('/')

  const result = await db.query.notifications.findMany({
    where: and(
      eq(notifications.userId, session.user.id),
      eq(notifications.isRead, 0)
    ),
  })

  return result.length
}

export async function getUserNotifications() {
  const session = await getSession()
  if (!session) return []

  const result = await db.query.notifications.findMany({
    where: eq(notifications.userId, session.user.id),
    with: {
      fromUser: true,
      post: true,
    },
    orderBy: (n, { desc }) => desc(n.createdAt),
    limit: 20,
  })

  return result
}

export async function markNotificationRead(notificationId: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  await db
    .update(notifications)
    .set({ isRead: 1 })
    .where(
      and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, session.user.id)
      )
    )

  redirect('/')
}

export async function markAllNotificationsRead() {
  const session = await getSession()
  if (!session) return redirect('/')

  await db
    .update(notifications)
    .set({ isRead: 1 })
    .where(eq(notifications.userId, session.user.id))

  redirect('/')
}

export async function createNotification(
  userId: string,
  type: string,
  fromUserId: string,
  postId?: string
) {
  if (userId === fromUserId) return

  await db.insert(notifications).values({
    id: generateId(),
    userId,
    type,
    fromUserId,
    postId,
    isRead: 0,
    createdAt: new Date(),
  })
}
