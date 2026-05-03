'use client'

import { useState } from 'react'
import { useFormStatus } from 'react-dom'
import { createReply } from '@/server/actions/replies'
import ReplyCard from './ReplyCard'

type ReplyWithAuthor = {
  id: string
  postId: string
  authorId: string
  content: string
  createdAt: Date
  author: {
    username: string
    avatarUrl?: string | null
  }
}

type ReplyListProps = {
  postId: string
  replies: ReplyWithAuthor[]
  currentUserId: string | undefined
}

export default function ReplyList({ postId, replies, currentUserId }: ReplyListProps) {
  const [content, setContent] = useState('')
  const status = useFormStatus()

  return (
    <div className="border-t border-gray-100 bg-gray-50/30">
      <form
        action={async (formData: FormData) => {
          const replyContent = formData.get('content') as string
          if (!replyContent.trim()) return
          await createReply(postId, replyContent)
          setContent('')
        }}
      >
        <div className="flex gap-2 p-3">
          <textarea
            name="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a reply..."
            rows={2}
            className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all bg-white"
            required
          />
          <button
            type="submit"
            disabled={status.pending || !content.trim()}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-40 disabled:cursor-not-allowed self-end shadow-sm transition-all"
          >
            Reply
          </button>
        </div>
      </form>

      {replies.length > 0 && (
        <div>
          <div className="px-4 py-2 text-xs font-medium text-gray-400">
            {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
          </div>
          {replies.map((reply) => (
            <ReplyCard
              key={reply.id}
              id={reply.id}
              authorName={reply.author.username}
              authorUsername={reply.author.username}
              authorAvatarUrl={reply.author.avatarUrl}
              content={reply.content}
              createdAt={reply.createdAt}
              isOwner={reply.authorId === currentUserId}
            />
          ))}
        </div>
      )}
    </div>
  )
}
