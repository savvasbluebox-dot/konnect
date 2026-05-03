'use client'

import { toggleLike } from '@/server/actions/likes'

type LikeButtonProps = {
  postId: string
  isLiked: boolean
  likeCount: number
}

export default function LikeButton({ postId, isLiked, likeCount }: LikeButtonProps) {
  return (
    <form action={() => toggleLike(postId)}>
      <button
        type="submit"
        className={`group flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-all ${
          isLiked
            ? 'text-red-500 bg-red-50'
            : 'text-gray-500 hover:text-red-500 hover:bg-red-50'
        }`}
      >
        <svg
          className={`h-5 w-5 transition-all ${isLiked ? 'scale-110' : 'group-hover:scale-110 group-hover:text-red-400'}`}
          fill={isLiked ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
          />
        </svg>
        <span className="font-medium">{likeCount}</span>
      </button>
    </form>
  )
}
