import { getSession } from '@/lib/auth'
import { getTimeline } from '@/server/actions/posts'
import { getPostLikes } from '@/server/actions/likes'
import { getRepliesByPost } from '@/server/actions/replies'
import { isPostSaved } from '@/server/actions/saved_posts'
import PostCard from './PostCard'

export default async function Timeline() {
  const session = await getSession()
  const postsList = await getTimeline()

  if (postsList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-100 dark:from-blue-900/30 to-purple-100 dark:to-purple-900/30 flex items-center justify-center mb-4">
          <svg className="h-10 w-10 text-blue-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 20v-6m0 0V6m0 6h6m-6 0H6" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No posts yet</h3>
        <p className="text-sm text-gray-400 dark:text-gray-500 text-center max-w-xs">
          Be the first to share something! Write a post above to start the conversation.
        </p>
      </div>
    )
  }

  const userId = session?.user.id
  const postIds = postsList.map((p: { id: string }) => p.id)

  const allLikes = await Promise.all(postIds.map((id: string) => getPostLikes(id)))
  const likesMap = new Map<string, { count: number; isLiked: boolean }>()
  allLikes.forEach((likes, i) => {
    likesMap.set(postIds[i], {
      count: likes.length,
      isLiked: !!userId && likes.some((l) => l.userId === userId),
    })
  })

  const allReplies = await Promise.all(postIds.map((id: string) => getRepliesByPost(id)))
  const repliesMap = new Map<string, any[]>()
  allReplies.forEach((replies, i) => {
    repliesMap.set(postIds[i], replies)
  })

  const allSaved = await Promise.all(postIds.map((id: string) => isPostSaved(id)))
  const savedMap = new Map<string, boolean>()
  allSaved.forEach((saved, i) => {
    savedMap.set(postIds[i], saved)
  })

  return (
    <div>
      <div className="px-4 py-2 text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider">
        Latest posts
      </div>
      {postsList.map((post: any) => {
        const likeInfo = likesMap.get(post.id) || { count: 0, isLiked: false }
        const replies = repliesMap.get(post.id) || []
        const saved = savedMap.get(post.id) || false
        return (
          <PostCard
            key={post.id}
            id={post.id}
            authorName={post.author.username}
            authorUsername={post.author.username}
            authorAvatarUrl={post.author.avatarUrl}
            content={post.content}
            imageUrl={post.imageUrl}
            videoUrl={post.videoUrl}
            createdAt={post.createdAt}
            updatedAt={post.updatedAt}
            isOwner={!!userId && userId === post.authorId}
            isLiked={likeInfo.isLiked}
            isSaved={saved}
            likeCount={likeInfo.count}
            replies={replies}
            currentUserId={userId}
          />
        )
      })}
    </div>
  )
}
