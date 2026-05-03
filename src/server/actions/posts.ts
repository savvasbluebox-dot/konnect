'use server'

import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { posts, replies, likes } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'
import fs from 'fs'
import path from 'path'

async function uploadFile(file: File): Promise<string> {
  const ext = file.name.split('.').pop() || 'bin'
  const filename = `${generateId()}.${ext}`
  const publicDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true })
  }
  const bytes = await file.arrayBuffer()
  fs.writeFileSync(path.join(publicDir, filename), Buffer.from(bytes))
  return `/uploads/${filename}`
}

export async function createPost(formData: FormData) {
  const session = await getSession()
  if (!session) return redirect('/')

  const content = formData.get('content') as string
  const imageFile = formData.get('image') as File | null

  if (!content || content.trim().length === 0) {
    if (!imageFile) return redirect('/')
  }

  let imageUrl: string | undefined
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadFile(imageFile)
  }

  await db.insert(posts).values({
    id: generateId(),
    authorId: session.user.id,
    content: content.trim(),
    imageUrl,
    createdAt: new Date(),
  })

  redirect('/')
}

export async function deletePost(postId: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  const post = await db.query.posts.findFirst({
    where: eq(posts.id, postId),
  })

  if (!post || post.authorId !== session.user.id) return redirect('/')

  await db.delete(replies).where(eq(replies.postId, postId))
  await db.delete(likes).where(eq(likes.postId, postId))
  await db.delete(posts).where(eq(posts.id, postId))
  redirect('/')
}

export async function getTimeline() {
  const postsList = await db.query.posts.findMany({
    with: {
      author: true,
    },
    orderBy: (posts, { desc }) => [desc(posts.createdAt)],
  })

  return postsList
}