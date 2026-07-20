'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { deletePost } from '@/server/actions/posts'
import { toggleSavePost } from '@/server/actions/saved_posts'
import { formatDistanceToNow } from 'date-fns'
import LikeButton from './LikeButton'
import ReplyList from './ReplyList'
import MediaLightbox from '@/components/MediaLightbox'
import PostEditModal from '@/components/PostEditModal'

type PostCardProps = {
  id: string
  authorName: string
  authorUsername: string
  authorAvatarUrl?: string | null
  content: string
  imageUrl?: string | null
  videoUrl?: string | null
  createdAt: Date
  updatedAt?: Date | null
  isOwner: boolean
  isLiked: boolean
  isSaved: boolean
  likeCount: number
  replies?: any[]
  currentUserId?: string
}

function renderHashtags(text: string) {
  const parts = text.split(/(#\w+)/g)
  return parts.map((part, i) => {
    if (part.startsWith('#')) {
      const tag = part.slice(1)
      return (
        <a
          key={i}
          href={`/saved?q=${tag}`}
          className="text-blue-500 hover:underline font-medium cursor-pointer"
        >
          {part}
        </a>
      )
    }
    return <span key={i}>{part}</span>
  })
}

export default function PostCard({
  id,
  authorName,
  authorUsername,
  authorAvatarUrl,
  content,
  imageUrl,
  videoUrl,
  createdAt,
  updatedAt,
  isOwner,
  isLiked,
  isSaved,
  likeCount,
  replies = [],
  currentUserId,
}: PostCardProps) {
  const [showReplies, setShowReplies] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [saved, setSaved] = useState(isSaved)
  const status = useFormStatus()

  const handleSave = () => {
    setSaved(!saved)
    toggleSavePost(id)
  }

  return (
    <article className="border-b border-gray-100 dark:border-zinc-700 hover:bg-gray-50/50 dark:hover:bg-zinc-800/50 transition-colors">
      <div className="px-4 py-3">
        <div className="flex gap-3">
          <div className="flex-shrink-0">
            {authorAvatarUrl ? (
              <img
                src={authorAvatarUrl}
                alt={authorName}
                className="h-10 w-10 rounded-full object-cover ring-2 ring-gray-100 dark:ring-zinc-700"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-md ring-2 ring-gray-100 dark:ring-zinc-700">
                {authorName[0]?.toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 text-sm flex-wrap">
              <a href={`/u/${authorUsername}`} className="font-bold text-gray-900 dark:text-white hover:underline truncate">
                {authorName}
              </a>
              <span className="text-gray-500 dark:text-gray-400 truncate">@{authorUsername}</span>
              <span className="text-gray-300 dark:text-gray-600">·</span>
              <time className="text-gray-400 dark:text-gray-500 hover:underline cursor-pointer" suppressHydrationWarning>
                {formatDistanceToNow(createdAt, { addSuffix: true })}
              </time>
              {updatedAt && (
                <span className="text-xs text-gray-400 dark:text-gray-500">(edited)</span>
              )}
              {isOwner && (
                <span className="ml-auto text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-zinc-700 px-2 py-0.5 rounded-full">
                  You
                </span>
              )}
            </div>
            <p className="mt-1.5 text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words leading-relaxed">
              {renderHashtags(content)}
            </p>
            {imageUrl && (
              <div
                className="mt-3 rounded-2xl overflow-hidden border border-gray-100 dark:border-zinc-700 shadow-sm cursor-pointer"
                onClick={() => setLightboxOpen(true)}
              >
                <img
                  src={imageUrl}
                  alt="Post attachment"
                  className="w-full max-h-96 object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            )}
            {videoUrl && (
              <div
                className="mt-3 rounded-2xl overflow-hidden border border-gray-100 dark:border-zinc-700 shadow-sm cursor-pointer"
                onClick={() => setLightboxOpen(true)}
              >
                <video src={videoUrl} controls className="w-full max-h-96" />
              </div>
            )}
            <div className="mt-3 flex items-center justify-between max-w-md">
              <LikeButton postId={id} isLiked={isLiked} likeCount={likeCount} />

              <button
                type="button"
                onClick={() => setShowReplies(!showReplies)}
                className={`group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-all ${
                  showReplies
                    ? 'text-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'text-gray-500 dark:text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                }`}
              >
                <svg className="h-5 w-5 transition-transform group-hover:scale-110" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4m4-4l-4 4 4 4m6-8v8" />
                </svg>
                <span className="font-medium">{replies.length || ''}</span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                className={`group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-all ${
                  saved
                    ? 'text-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'text-gray-500 dark:text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                }`}
              >
                <svg
                  className="h-5 w-5 transition-transform group-hover:scale-110"
                  fill={saved ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
              </button>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
              )}

              {isOwner && (
                <form action={() => deletePost(id)}>
                  <button
                    type="submit"
                    disabled={status.pending}
                    className="group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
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
      <MediaLightbox
        imageUrl={imageUrl || null}
        videoUrl={videoUrl || null}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
      <PostEditModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        postId={id}
        currentContent={content}
      />
    </article>
  )
}
