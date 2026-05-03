import { getSession } from '@/lib/auth'
import { getMessagesWithUser, markMessagesAsRead } from '@/server/actions/messages'
import Sidebar from '@/components/Sidebar'
import SignOutButton from '@/components/SignOutButton'
import MessageList from '@/components/messages/MessageList'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { users } from '@/db/schema'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ userId: string }>
}

export default async function ConversationPage({ params }: Props) {
  const session = await getSession()
  const { userId } = await params

  if (!session) {
    redirect('/login')
  }

  const otherUser = await db.query.users.findFirst({
    where: eq(users.id, userId),
  })

  if (!otherUser) {
    redirect('/messages')
  }

  await markMessagesAsRead(userId)
  const messages = await getMessagesWithUser(userId)

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl main-content-constrained h-dvh flex flex-col">
          <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md px-4 py-3 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <a href="/messages">
                  <svg className="h-5 w-5 text-gray-600 hover:text-gray-900" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </a>
                {otherUser.avatarUrl ? (
                  <img
                    src={otherUser.avatarUrl}
                    alt={otherUser.username}
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-md">
                    {otherUser.username[0]?.toUpperCase()}
                  </div>
                )}
                <a href={`/u/${otherUser.username}`} className="hover:underline">
                  <h1 className="text-lg font-bold text-gray-900">{otherUser.username}</h1>
                </a>
              </div>
              <SignOutButton />
            </div>
          </header>
          <div className="flex-1 overflow-hidden bg-white min-h-0">
            <MessageList
              messages={messages}
              currentUserId={session.user.id}
              recipientId={userId}
            />
          </div>
        </div>
      </main>
    </div>
  )
}