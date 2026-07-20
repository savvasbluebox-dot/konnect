'use server'

import { eq, and } from 'drizzle-orm'
import { db } from '../../db'
import { likes, posts } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'
import { createNotification } from './notifications'

export async function toggleLike(postId: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  const existing = await db.query.likes.findFirst({
    where: and(eq(likes.userId, session.user.id), eq(likes.postId, postId)),
  })

  if (existing) {
    await db.delete(likes).where(eq(likes.id, existing.id))
  } else {
    const post = await db.query.posts.findFirst({
      where: eq(posts.id, postId),
    })

    await db.insert(likes).values({
      id: generateId(),
      userId: session.user.id,
      postId,
      createdAt: new Date(),
    })

    if (post && post.authorId !== session.user.id) {
      await createNotification(post.authorId, 'like', session.user.id, postId)
    }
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
