'use server'

import { eq, or, like, sql } from 'drizzle-orm'
import { db } from '../../db'
import { posts, replies, likes, users } from '../../db/schema'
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
  const videoFile = formData.get('video') as File | null

  if (!content || content.trim().length === 0) {
    if (!imageFile && !videoFile) return redirect('/')
  }

  let imageUrl: string | undefined
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadFile(imageFile)
  }

  let videoUrl: string | undefined
  if (videoFile && videoFile.size > 0) {
    videoUrl = await uploadFile(videoFile)
  }

  await db.insert(posts).values({
    id: generateId(),
    authorId: session.user.id,
    content: content.trim(),
    imageUrl,
    videoUrl,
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

export async function editPost(postId: string, newContent: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  const post = await db.query.posts.findFirst({
    where: eq(posts.id, postId),
  })

  if (!post || post.authorId !== session.user.id) return redirect('/')

  await db
    .update(posts)
    .set({
      content: newContent.trim(),
      updatedAt: new Date(),
    })
    .where(eq(posts.id, postId))

  redirect('/')
}

export async function searchPosts(query: string) {
  const session = await getSession()
  if (!session) return []

  const searchPattern = `%${query}%`

  const matchedPosts = await db
    .select({
      id: posts.id,
      authorId: posts.authorId,
      content: posts.content,
      imageUrl: posts.imageUrl,
      videoUrl: posts.videoUrl,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
    })
    .from(posts)
    .innerJoin(users, eq(posts.authorId, users.id))
    .where(
      or(
        sql`${posts.content} ILIKE ${searchPattern}`,
        sql`${users.username} ILIKE ${searchPattern}`
      )
    )
    .orderBy(sql`${posts.createdAt} DESC`)
    .limit(20)

  const authorIds = [...new Set(matchedPosts.map((p) => p.authorId))]
  const authors = await db.query.users.findMany()
  const authorMap = new Map(authors.map((u) => [u.id, u]))

  return matchedPosts.map((p) => ({
    ...p,
    author: authorMap.get(p.authorId) ?? null,
  }))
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