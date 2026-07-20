'use server'

import { eq, and, or } from 'drizzle-orm'
import { db } from '../../db'
import { friends, friend_requests, users } from '../../db/schema'
import { getSession, generateId } from '../../lib/auth'
import { redirect } from 'next/navigation'

export async function sendFriendRequest(formData: FormData) {
  const session = await getSession()
  if (!session) return redirect('/friends')

  const targetUserId = formData.get('targetUserId') as string
  if (targetUserId === session.user.id) return redirect('/friends')

  const alreadyFriend = await db.query.friends.findFirst({
    where: and(
      eq(friends.userId, session.user.id),
      eq(friends.friendId, targetUserId)
    ),
  })

  if (alreadyFriend) return redirect('/friends')

  const existingRequest = await db.query.friend_requests.findFirst({
    where: and(
      eq(friend_requests.fromUserId, session.user.id),
      eq(friend_requests.toUserId, targetUserId)
    ),
  })

  if (existingRequest) return redirect('/friends')

  const incomingRequest = await db.query.friend_requests.findFirst({
    where: and(
      eq(friend_requests.fromUserId, targetUserId),
      eq(friend_requests.toUserId, session.user.id)
    ),
  })

  if (incomingRequest && incomingRequest.status === 'pending') {
    await acceptFriendRequest(incomingRequest.id)
    return redirect('/friends')
  }

  await db.insert(friend_requests).values({
    id: generateId(),
    fromUserId: session.user.id,
    toUserId: targetUserId,
    status: 'pending',
    createdAt: new Date(),
  })

  redirect('/friends')
}

export async function acceptFriendRequest(requestId: string) {
  const session = await getSession()
  if (!session) return redirect('/friends')

  const request = await db.query.friend_requests.findFirst({
    where: eq(friend_requests.id, requestId),
  })

  if (!request) return redirect('/friends')

  await db
    .update(friend_requests)
    .set({ status: 'accepted' })
    .where(eq(friend_requests.id, requestId))

  await db.insert(friends).values({
    id: generateId(),
    userId: request.toUserId,
    friendId: request.fromUserId,
    createdAt: new Date(),
  })

  await db.insert(friends).values({
    id: generateId(),
    userId: request.fromUserId,
    friendId: request.toUserId,
    createdAt: new Date(),
  })
}

export async function declineFriendRequest(requestId: string) {
  const session = await getSession()
  if (!session) return redirect('/friends')

  await db
    .update(friend_requests)
    .set({ status: 'declined' })
    .where(eq(friend_requests.id, requestId))
}

export async function getFriendRequests() {
  const session = await getSession()
  if (!session) return { incoming: [], outgoing: [] }

  const incoming = await db.query.friend_requests.findMany({
    where: and(
      eq(friend_requests.toUserId, session.user.id),
      eq(friend_requests.status, 'pending')
    ),
    with: {
      fromUser: true,
    },
    orderBy: (r, { desc }) => desc(r.createdAt),
  })

  const outgoing = await db.query.friend_requests.findMany({
    where: and(
      eq(friend_requests.fromUserId, session.user.id),
      eq(friend_requests.status, 'pending')
    ),
    with: {
      toUser: true,
    },
    orderBy: (r, { desc }) => desc(r.createdAt),
  })

  return {
    incoming: incoming.map((r) => r.fromUser).filter(Boolean),
    outgoing: outgoing.map((r) => r.toUser).filter(Boolean),
  }
}

export async function getFriendRequestIds() {
  const session = await getSession()
  if (!session) return { sent: [], received: [] }

  const sent = await db.query.friend_requests.findMany({
    where: and(
      eq(friend_requests.fromUserId, session.user.id),
      eq(friend_requests.status, 'pending')
    ),
  })

  const received = await db.query.friend_requests.findMany({
    where: and(
      eq(friend_requests.toUserId, session.user.id),
      eq(friend_requests.status, 'pending')
    ),
  })

  return {
    sent: sent.map((r) => r.toUserId),
    received: received.map((r) => r.fromUserId),
  }
}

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
