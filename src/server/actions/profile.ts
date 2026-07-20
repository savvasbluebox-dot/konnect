'use server'

import { eq, or } from 'drizzle-orm'
import { db } from '../../db'
import { users, sessions, posts, replies, likes, messages, friends } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import fs from 'fs'
import path from 'path'

export async function getCurrentUser() {
  const session = await getSession()
  if (!session) return null
  return {
    id: session.user.id,
    username: session.user.username,
    avatarUrl: session.user.avatarUrl,
    bio: session.user.bio,
  }
}

export async function updateBio(formData: FormData) {
  const session = await getSession()
  if (!session) return redirect('/')

  const bio = formData.get('bio') as string
  if (bio && bio.length > 200) {
    return { error: 'Bio must be 200 characters or less' }
  }

  await db
    .update(users)
    .set({ bio: bio || null })
    .where(eq(users.id, session.user.id))

  redirect('/')
}

export async function updateUsername(formData: FormData) {
  const session = await getSession()
  if (!session) return redirect('/')

  const newUsername = formData.get('username') as string
  if (!newUsername || newUsername.trim().length < 3) {
    return { error: 'Username must be at least 3 characters' }
  }
  if (newUsername.trim().length > 20) {
    return { error: 'Username must be 20 characters or less' }
  }

  const existing = await db.query.users.findFirst({
    where: eq(users.username, newUsername.trim()),
  })

  if (existing && existing.id !== session.user.id) {
    return { error: 'Username is already taken' }
  }

  await db
    .update(users)
    .set({ username: newUsername.trim() })
    .where(eq(users.id, session.user.id))

  redirect('/')
}

export async function updateAvatar(formData: FormData) {
  const session = await getSession()
  if (!session) return redirect('/')

  const avatarType = formData.get('avatarType') as string

  if (avatarType === 'preset') {
    const presetId = formData.get('presetId') as string
    const avatarUrl = `/avatars/preset-${presetId}.svg`
    await db
      .update(users)
      .set({ avatarUrl })
      .where(eq(users.id, session.user.id))
  } else if (avatarType === 'custom') {
    const file = formData.get('customAvatar') as File | null
    if (file && file.size > 0) {
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const ext = file.name.split('.').pop() || 'jpg'
      const filename = `avatar-${session.user.id}-${generateId()}.${ext}`
      const publicDir = path.join(process.cwd(), 'public', 'avatars')
      if (!fs.existsSync(publicDir)) {
        fs.mkdirSync(publicDir, { recursive: true })
      }
      fs.writeFileSync(path.join(publicDir, filename), buffer)
      const avatarUrl = `/avatars/${filename}`
      await db
        .update(users)
        .set({ avatarUrl })
        .where(eq(users.id, session.user.id))
    }
  }

  redirect('/')
}

export async function deleteAccount() {
  const session = await getSession()
  if (!session) return redirect('/')

  const userId = session.user.id

  await db.delete(friends).where(
    or(eq(friends.userId, userId), eq(friends.friendId, userId))
  )
  await db.delete(messages).where(
    or(eq(messages.senderId, userId), eq(messages.recipientId, userId))
  )
  await db.delete(likes).where(eq(likes.userId, userId))
  await db.delete(replies).where(eq(replies.authorId, userId))
  const userPosts = await db.query.posts.findMany({
    where: eq(posts.authorId, userId),
  })
  for (const post of userPosts) {
    await db.delete(replies).where(eq(replies.postId, post.id))
    await db.delete(likes).where(eq(likes.postId, post.id))
  }
  await db.delete(posts).where(eq(posts.authorId, userId))
  await db.delete(sessions).where(eq(sessions.userId, userId))
  await db.delete(users).where(eq(users.id, userId))

  const cookieStore = await cookies()
  cookieStore.delete('session')

  redirect('/signup')
}
