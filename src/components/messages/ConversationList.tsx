'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'

type ConversationItem = {
  userId: string
  user: {
    id: string
    username: string
    avatarUrl?: string | null
  } | null
  lastMessage: string | null
  lastCreatedAt: Date
}

type ConversationListProps = {
  conversations: ConversationItem[]
  selectedUserId?: string
}

export default function ConversationList({
  conversations,
  selectedUserId,
}: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-purple-100">
          <svg className="h-8 w-8 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <h3 className="text-base font-semibold text-gray-900">No messages yet</h3>
        <p className="mt-1 text-sm text-gray-500">Start a conversation with someone</p>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto">
      {conversations.map((conv) => (
        <Link
          key={conv.userId}
          href={`/messages/${conv.userId}`}
          className={`flex gap-3 border-b px-4 py-3 transition-colors hover:bg-gray-50 ${
            selectedUserId === conv.userId ? 'bg-blue-50 hover:bg-blue-50' : ''
          }`}
        >
          <div className="flex-shrink-0">
            {conv.user?.avatarUrl ? (
              <img
                src={conv.user.avatarUrl}
                alt={conv.user.username}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-lg font-bold text-white shadow-md">
                {conv.user?.username?.[0]?.toUpperCase() || '?'}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-900">
                {conv.user?.username || 'Unknown'}
              </span>
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(conv.lastCreatedAt, { addSuffix: true })}
              </span>
            </div>
            <p className="truncate text-sm text-gray-500">{conv.lastMessage}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
