'use server'

import { eq, and } from 'drizzle-orm'
import { db } from '../../db'
import { saved_posts } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'

export async function toggleSavePost(postId: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  const existing = await db.query.saved_posts.findFirst({
    where: and(
      eq(saved_posts.userId, session.user.id),
      eq(saved_posts.postId, postId)
    ),
  })

  if (existing) {
    await db.delete(saved_posts).where(eq(saved_posts.id, existing.id))
  } else {
    await db.insert(saved_posts).values({
      id: generateId(),
      userId: session.user.id,
      postId,
      createdAt: new Date(),
    })
  }

  redirect('/')
}

export async function getSavedPosts() {
  const session = await getSession()
  if (!session) return []

  const result = await db.query.saved_posts.findMany({
    where: eq(saved_posts.userId, session.user.id),
    with: {
      post: {
        with: {
          author: true,
        },
      },
    },
    orderBy: (s, { desc }) => desc(s.createdAt),
  })

  return result.map((s) => s.post).filter(Boolean)
}

export async function isPostSaved(postId: string) {
  const session = await getSession()
  if (!session) return false

  const existing = await db.query.saved_posts.findFirst({
    where: and(
      eq(saved_posts.userId, session.user.id),
      eq(saved_posts.postId, postId)
    ),
  })

  return !!existing
}
