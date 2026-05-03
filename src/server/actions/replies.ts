'use server'

import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { replies } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'

export async function createReply(postId: string, content: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  if (!content.trim()) return redirect('/')

  await db.insert(replies).values({
    id: generateId(),
    postId,
    authorId: session.user.id,
    content: content.trim(),
    createdAt: new Date(),
  })

  redirect('/')
}

export async function deleteReply(replyId: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  const reply = await db.query.replies.findFirst({
    where: eq(replies.id, replyId),
  })

  if (!reply || reply.authorId !== session.user.id) {
    return redirect('/')
  }

  await db.delete(replies).where(eq(replies.id, replyId))
  redirect('/')
}

export async function getRepliesByPost(postId: string) {
  const result = await db.query.replies.findMany({
    where: eq(replies.postId, postId),
    with: {
      author: true,
    },
    orderBy: (r, { asc }) => asc(r.createdAt),
  })
  return result
}
