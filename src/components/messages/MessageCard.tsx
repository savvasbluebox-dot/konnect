'use client'

import { formatDistanceToNow } from 'date-fns'
import { deleteMessage } from '@/server/actions/messages'

type MessageCardProps = {
  id?: string
  content?: string | null
  imageUrl?: string | null
  createdAt: Date
  isOwn: boolean
  senderName: string
}

function renderContent(text: string, isOwn: boolean) {
  const linkClass = isOwn ? 'text-blue-200 underline' : 'text-blue-600 underline'
  const parts: React.ReactNode[] = []
  let key = 0

  const segments = text.split(/((?:https?:\/\/)[^\s]+|@[\w]+)/g)

  for (const segment of segments) {
    if (segment.startsWith('http://') || segment.startsWith('https://')) {
      const display = segment.length > 40 ? segment.slice(0, 37) + '...' : segment
      parts.push(
        <a key={key++} href={segment} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {display}
        </a>
      )
    } else if (segment.startsWith('@')) {
      const username = segment.slice(1)
      parts.push(
        <a key={key++} href={`/u/${username}`} className={linkClass}>
          {segment}
        </a>
      )
    } else {
      parts.push(<span key={key++}>{segment}</span>)
    }
  }

  return parts
}

export default function MessageCard({
  id,
  content,
  imageUrl,
  createdAt,
  isOwn,
}: MessageCardProps) {
  const handleDelete = () => {
    if (id) {
      deleteMessage(id)
    }
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2 group`}>
      <div
        className={`max-w-xs lg:max-w-md rounded-2xl px-4 py-2 shadow-sm relative ${
          isOwn
            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
            : 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-gray-100'
        }`}
      >
        {isOwn && (
          <button
            onClick={handleDelete}
            className="absolute -top-2 -right-2 rounded-full bg-red-500 p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
        {content && (
          <p className="text-sm break-words whitespace-pre-wrap">{renderContent(content, isOwn)}</p>
        )}
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Shared image"
            className="mt-2 rounded-lg max-w-full max-h-48 object-cover"
          />
        )}
        <p
          className={`mt-1 text-right text-xs ${
            isOwn ? 'text-blue-100' : 'text-gray-400 dark:text-gray-500'
          }`}
        >
          {formatDistanceToNow(createdAt, { addSuffix: true })}
        </p>
      </div>
    </div>
  )
}
