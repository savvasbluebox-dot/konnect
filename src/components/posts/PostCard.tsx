'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { deletePost } from '@/server/actions/posts'
import { formatDistanceToNow } from 'date-fns'
import LikeButton from './LikeButton'
import ReplyList from './ReplyList'

type PostCardProps = {
  id: string
  authorName: string
  authorUsername: string
  authorAvatarUrl?: string | null
  content: string
  imageUrl?: string | null
  createdAt: Date
  isOwner: boolean
  isLiked: boolean
  likeCount: number
  replies?: any[]
  currentUserId?: string
}

export default function PostCard({
  id,
  authorName,
  authorUsername,
  authorAvatarUrl,
  content,
  imageUrl,
  createdAt,
  isOwner,
  isLiked,
  likeCount,
  replies = [],
  currentUserId,
}: PostCardProps) {
  const [showReplies, setShowReplies] = useState(false)
  const status = useFormStatus()

  return (
    <article className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
      <div className="px-4 py-3">
        <div className="flex gap-3">
          <div className="flex-shrink-0">
            {authorAvatarUrl ? (
              <img
                src={authorAvatarUrl}
                alt={authorName}
                className="h-10 w-10 rounded-full object-cover ring-2 ring-gray-100"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-md ring-2 ring-gray-100">
                {authorName[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 text-sm flex-wrap">
              <span className="font-bold text-gray-900 truncate">{authorName}</span>
              <span className="text-gray-500 truncate">@{authorUsername}</span>
              <span className="text-gray-300">·</span>
              <time className="text-gray-400 hover:underline cursor-pointer" suppressHydrationWarning>
                {formatDistanceToNow(createdAt, { addSuffix: true })}
              </time>
             {isOwner && (
                <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  You
                </span>
              )}
            </div>
            <p className="mt-1.5 text-gray-800 whitespace-pre-wrap break-words leading-relaxed">{content}</p>
            {imageUrl && (
              <div className="mt-3 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                <img
                  src={imageUrl}
                  alt="Post attachment"
                  className="w-full max-h-96 object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                />
              </div>
            )}
            <div className="mt-3 flex items-center justify-between max-w-md">
              <LikeButton postId={id} isLiked={isLiked} likeCount={likeCount} />
              
              <button
                type="button"
                onClick={() => setShowReplies(!showReplies)}
                className={`group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-all ${
                  showReplies
                    ? 'text-blue-500 bg-blue-50'
                    : 'text-gray-500 hover:text-blue-500 hover:bg-blue-50'
                }`}
              >
                <svg className="h-5 w-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4m4-4l-4 4 4 4m6-8v8" />
                </svg>
                <span className="font-medium">{replies.length || ''}</span>
              </button>

 {isOwner && (
                <form action={() => deletePost(id)}>
                  <button
                    type="submit"
                    disabled={status.pending}
                    className="group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
      {showReplies && (
        <ReplyList postId={id} replies={replies} currentUserId={currentUserId} />
      )}
    </article>
  )
}
