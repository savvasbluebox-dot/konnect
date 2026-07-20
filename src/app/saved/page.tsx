import { getSession } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'
import ProfileDropdown from '@/components/ProfileDropdown'
import { getSavedPosts } from '@/server/actions/saved_posts'
import { getPostLikes } from '@/server/actions/likes'
import { isPostSaved } from '@/server/actions/saved_posts'
import { formatDistanceToNow } from 'date-fns'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function SavedPostsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const savedPosts = await getSavedPosts()

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-zinc-900">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl main-content-constrained">
          <header className="sticky top-0 z-10 border-b border-gray-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md">
            <div className="flex items-center justify-between px-4 py-3">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Saved Posts</h1>
              <ProfileDropdown />
            </div>
          </header>

          <div className="bg-white dark:bg-zinc-900">
            {savedPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-100 dark:from-blue-900/30 to-purple-100 dark:to-purple-900/30 flex items-center justify-center mb-4">
                  <svg className="h-10 w-10 text-blue-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No saved posts</h3>
                <p className="text-sm text-gray-400 dark:text-gray-500">Save posts to find them easily later.</p>
              </div>
            ) : (
              savedPosts.map(async (post: any) => {
                const likes = await getPostLikes(post.id)
                const saved = await isPostSaved(post.id)
                return (
                  <div
                    key={post.id}
                    className="border-b border-gray-100 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors px-4 py-3"
                  >
                    <div className="flex gap-3">
                      <div className="flex-shrink-0">
                        {post.author?.avatarUrl ? (
                          <img src={post.author.avatarUrl} alt={post.author.username} className="h-10 w-10 rounded-full object-cover" />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                            {post.author?.username?.[0]?.toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 text-sm">
                          <a href={`/u/${post.author?.username}`} className="font-bold text-gray-900 dark:text-white hover:underline">
                            {post.author?.username}
                          </a>
                          <span className="text-gray-500 dark:text-gray-400">@{post.author?.username}</span>
                          <span className="text-gray-300 dark:text-gray-600">·</span>
                          <time className="text-gray-400 dark:text-gray-500" suppressHydrationWarning>
                            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                          </time>
                        </div>
                        <p className="mt-1.5 text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">{post.content}</p>
                        {post.imageUrl && (
                          <img src={post.imageUrl} alt="Post" className="mt-3 rounded-2xl max-h-72 object-cover" />
                        )}
                        <div className="mt-2 flex items-center gap-4">
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {likes.length} like{likes.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
          <div className="pb-20 phone-bottom-nav-spacer" />
        </div>
      </main>
    </div>
  )
}
