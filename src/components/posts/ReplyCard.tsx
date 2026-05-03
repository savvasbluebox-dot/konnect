'use client'

import { useFormStatus } from 'react-dom'
import { deleteReply } from '@/server/actions/replies'
import { formatDistanceToNow } from 'date-fns'

type ReplyCardProps = {
  id: string
  authorName: string
  authorUsername: string
  authorAvatarUrl?: string | null
  content: string
  createdAt: Date
  isOwner: boolean
}

export default function ReplyCard({
  id,
  authorName,
  authorUsername,
  authorAvatarUrl,
  content,
  createdAt,
  isOwner,
}: ReplyCardProps) {
  const status = useFormStatus()

  return (
    <div className="border-b border-gray-50 px-4 py-3 hover:bg-gray-50/80 transition-colors">
      <div className="flex gap-2">
        <div className="flex-shrink-0">
          <div className="w-0.5 h-full absolute bg-blue-300/50" style={{ left: 'calc(50% - 2px)' }}></div>
        </div>
        <div className="flex-shrink-0">
          {authorAvatarUrl ? (
            <img
              src={authorAvatarUrl}
              alt={authorName}
              className="h-8 w-8 rounded-full object-cover ring-2 ring-gray-50"
            />
          ) : (
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white ring-2 ring-gray-50">
              {authorName[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 text-xs">
            <span className="font-bold text-gray-900">{authorName}</span>
            <span className="text-gray-400">@{authorUsername}</span>
            <span className="text-gray-300">·</span>
            <time className="text-gray-400">
              {formatDistanceToNow(createdAt, { addSuffix: true })}
            </time>
          </div>
          <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap break-words">{content}</p>
          {isOwner && (
            <form action={() => deleteReply(id)}>
              <button
                type="submit"
                disabled={status.pending}
                className="mt-1 p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
