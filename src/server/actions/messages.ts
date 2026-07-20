'use server'

import { eq, and, or, desc, asc } from 'drizzle-orm'
import { db } from '../../db'
import { messages, users, blocked_users } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'
import fs from 'fs'
import path from 'path'

async function uploadMedia(file: File, prefix: string): Promise<string> {
  const ext = file.name.split('.').pop() || 'bin'
  const filename = `${prefix}${generateId()}.${ext}`
  const publicDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true })
  }
  const bytes = await file.arrayBuffer()
  fs.writeFileSync(path.join(publicDir, filename), Buffer.from(bytes))
  return `/uploads/${filename}`
}

export async function sendMessage(formData: FormData) {
  const session = await getSession()
  if (!session) return redirect('/')

  const recipientId = formData.get('recipientId') as string
  const content = (formData.get('content') as string) || ''
  const imageFile = formData.get('image') as File | null

  if (!content.trim() && (!imageFile || imageFile.size === 0)) {
    return redirect('/messages')
  }

  let imageUrl: string | undefined
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadMedia(imageFile, 'msg-')
  }

  await db.insert(messages).values({
    id: generateId(),
    senderId: session.user.id,
    recipientId,
    content: content.trim() || null,
    imageUrl,
    createdAt: new Date(),
    isRead: 0,
  })

  redirect(`/messages/${recipientId}`)
}

export async function getConversations() {
  const session = await getSession()
  if (!session) return []

  const userMessages = await db
    .select({
      senderId: messages.senderId,
      recipientId: messages.recipientId,
      lastMessage: messages.content,
      lastCreatedAt: messages.createdAt,
    })
    .from(messages)
    .where(
      or(
        eq(messages.senderId, session.user.id),
        eq(messages.recipientId, session.user.id)
      )
    )
    .orderBy(desc(messages.createdAt))

  const seen = new Set<string>()
  const conversations: Array<{
    userId: string
    lastMessage: string | null
    lastCreatedAt: Date
  }> = []

  for (const msg of userMessages) {
    const otherId = msg.senderId === session.user.id ? msg.recipientId : msg.senderId
    if (!seen.has(otherId)) {
      seen.add(otherId)
      conversations.push({
        userId: otherId,
        lastMessage: msg.lastMessage,
        lastCreatedAt: msg.lastCreatedAt,
      })
    }
  }

  const userIds = conversations.map((c) => c.userId)
  const conversationUsers = await Promise.all(
    userIds.map(async (id) => {
      const user = await db.query.users.findFirst({
        where: eq(users.id, id),
      })
      return { userId: id, user }
    })
  )

  return conversations.map((c) => {
    const found = conversationUsers.find((cu) => cu.userId === c.userId)
    return { ...c, user: found?.user || null }
  })
}

export async function getMessagesWithUser(otherUserId: string) {
  const session = await getSession()
  if (!session) return []

  const result = await db.query.messages.findMany({
    where: or(
      and(
        eq(messages.senderId, session.user.id),
        eq(messages.recipientId, otherUserId)
      ),
      and(
        eq(messages.senderId, otherUserId),
        eq(messages.recipientId, session.user.id)
      )
    ),
    with: {
      sender: true,
    },
    orderBy: asc(messages.createdAt),
  })

  return result
}

export async function getUsersForDM() {
  const session = await getSession()
  if (!session) return []

  const userMessages = await db
    .select({
      senderId: messages.senderId,
      recipientId: messages.recipientId,
    })
    .from(messages)
    .where(
      or(
        eq(messages.senderId, session.user.id),
        eq(messages.recipientId, session.user.id)
      )
    )

  const userIds = new Set<string>()
  for (const msg of userMessages) {
    if (msg.senderId !== session.user.id) userIds.add(msg.senderId)
    if (msg.recipientId !== session.user.id) userIds.add(msg.recipientId)
  }

  const allUsers = await db.query.users.findMany()
  return allUsers
    .filter((u) => u.id !== session.user.id && userIds.has(u.id))
    .slice(0, 20)
}

export async function markMessagesAsRead(otherUserId: string) {
  const session = await getSession()
  if (!session) return

  await db
    .update(messages)
    .set({ isRead: 1 })
    .where(
      and(
        eq(messages.senderId, otherUserId),
        eq(messages.recipientId, session.user.id),
        eq(messages.isRead, 0)
      )
    )
}

export async function searchUsers(query: string) {
  const session = await getSession()
  if (!session) return []

  const allUsers = await db.query.users.findMany()
  return allUsers
    .filter((u) => u.id !== session.user.id && u.username.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 10)
}

export async function deleteMessage(messageId: string) {
  const session = await getSession()
  if (!session) return

  const message = await db.query.messages.findFirst({
    where: eq(messages.id, messageId),
  })

  if (!message || message.senderId !== session.user.id) return

  await db.delete(messages).where(eq(messages.id, messageId))
}

export async function startConversation(recipientId: string, content: string) {
  const session = await getSession()
  if (!session) return redirect('/')

  await db.insert(messages).values({
    id: generateId(),
    senderId: session.user.id,
    recipientId,
    content: content.trim() || null,
    createdAt: new Date(),
    isRead: 0,
  })

  redirect(`/messages/${recipientId}`)
}

export async function getBlockedUserIds() {
  const session = await getSession()
  if (!session) return []

  const blocked = await db.query.blocked_users.findMany({
    where: eq(blocked_users.blockerId, session.user.id),
  })

  return blocked.map((b) => b.blockedId)
}
