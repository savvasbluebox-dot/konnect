'use server'

import { eq, and } from 'drizzle-orm'
import { db } from '../../db'
import { likes } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'

export async function toggleLike(postId: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  const existing = await db.query.likes.findFirst({
    where: and(eq(likes.userId, session.user.id), eq(likes.postId, postId)),
  })

  if (existing) {
    await db.delete(likes).where(eq(likes.id, existing.id))
  } else {
    await db.insert(likes).values({
      id: generateId(),
      userId: session.user.id,
      postId,
      createdAt: new Date(),
    })
  }

  redirect('/')
}

export async function getLikeCount(postId: string) {
  const result = await db.select({ count: likes }).from(likes).where(eq(likes.postId, postId))
  return result.length
}

export async function getPostLikes(postId: string) {
  const result = await db.query.likes.findMany({
    where: eq(likes.postId, postId),
    with: {
      user: true,
    },
  })
  return result
}
