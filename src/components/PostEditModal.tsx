'use client'

import { useState } from 'react'
import { editPost } from '@/server/actions/posts'

type PostEditModalProps = {
  isOpen: boolean
  onClose: () => void
  postId: string
  currentContent: string
}

const MAX_CHARS = 500

export default function PostEditModal({ isOpen, onClose, postId, currentContent }: PostEditModalProps) {
  const [content, setContent] = useState(currentContent)

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[10000] bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h3 className="font-bold text-gray-900">Edit Post</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form
          action={async () => {
            await editPost(postId, content)
          }}
          className="p-4"
        >
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full resize-none border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={5}
            maxLength={MAX_CHARS + 50}
          />
          <div className="flex items-center justify-between mt-3">
            <span className={`text-xs font-medium ${content.length > MAX_CHARS ? 'text-red-500' : 'text-gray-400'}`}>
              {content.length}/{MAX_CHARS}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={content.length === 0 || content.length > MAX_CHARS}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
