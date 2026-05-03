'use server'

import { eq, and } from 'drizzle-orm'
import { db } from '../../db'
import { friends, users } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'

export async function addFriend(formData: FormData) {
  const session = await getSession()
  if (!session) return redirect('/')

  const targetUserId = formData.get('targetUserId') as string
  if (targetUserId === session.user.id) return redirect('/friends')

  const existing = await db.query.friends.findFirst({
    where: and(
      eq(friends.userId, session.user.id),
      eq(friends.friendId, targetUserId)
    ),
  })

  if (existing) return redirect('/friends')

  await db.insert(friends).values({
    id: generateId(),
    userId: session.user.id,
    friendId: targetUserId,
    createdAt: new Date(),
  })

  redirect('/friends')
}

export async function removeFriend(formData: FormData) {
  const session = await getSession()
  if (!session) return redirect('/')

  const targetUserId = formData.get('targetUserId') as string

  await db
    .delete(friends)
    .where(
      and(
        eq(friends.userId, session.user.id),
        eq(friends.friendId, targetUserId)
      )
    )

  redirect('/friends')
}

export async function getFriends() {
  const session = await getSession()
  if (!session) return []

  const friendRecords = await db.query.friends.findMany({
    where: eq(friends.userId, session.user.id),
    with: {
      friend: true,
    },
    orderBy: (f, { asc }) => asc(f.createdAt),
  })

  return friendRecords.map((r) => r.friend).filter(Boolean)
}

export async function isFriend(targetUserId: string) {
  const session = await getSession()
  if (!session) return false

  const record = await db.query.friends.findFirst({
    where: and(
      eq(friends.userId, session.user.id),
      eq(friends.friendId, targetUserId)
    ),
  })

  return !!record
}
