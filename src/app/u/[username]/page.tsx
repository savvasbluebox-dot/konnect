import { getSession } from '@/lib/auth'
import { eq, and } from 'drizzle-orm'
import { db } from '@/db'
import { users, posts, friends, blocked_users } from '@/db/schema'
import { redirect } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { getPostLikes } from '@/server/actions/likes'
import { getRepliesByPost } from '@/server/actions/replies'
import { isUserBlocked } from '@/server/actions/blocked_users'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ username: string }>
}

export default async function UserProfilePage({ params }: Props) {
  const session = await getSession()
  const { username } = await params

  if (!session) {
    redirect('/login')
  }

  const user = await db.query.users.findFirst({
    where: eq(users.username, username),
  })

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-zinc-900">
        <div className="text-gray-400 dark:text-gray-500 text-lg">User not found</div>
      </div>
    )
  }

  const userPosts = await db.query.posts.findMany({
    where: eq(posts.authorId, user.id),
    with: {
      author: true,
    },
    orderBy: (p, { desc }) => desc(p.createdAt),
  })

  const postIds = userPosts.map((p) => p.id)
  const allLikes = await Promise.all(postIds.map((id) => getPostLikes(id)))
  const allReplies = await Promise.all(postIds.map((id) => getRepliesByPost(id)))

  const isOwnProfile = session.user.id === user.id
  const isBlocked = await isUserBlocked(user.id)

  const friendsCount = await db.$count(friends, and(eq(friends.userId, user.id), eq(friends.friendId, user.id)))
  const friendsList = await db.query.friends.findMany({
    where: eq(friends.userId, user.id),
  })
  const friendsTotal = friendsList.length

  const blockedByUser = await db.query.blocked_users.findFirst({
    where: and(eq(blocked_users.blockerId, user.id), eq(blocked_users.blockedId, session.user.id)),
  })

  if (blockedByUser) {
    return (
      <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-zinc-900">
        <div className="text-gray-400 dark:text-gray-500 text-lg">This user has blocked you</div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-zinc-900">
      <div className="border-b border-gray-100 dark:border-zinc-700 px-4 py-6">
        <div className="flex items-start gap-4">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
            {user.username[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.username}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Joined {formatDistanceToNow(user.createdAt, { addSuffix: true })}
            </p>
          </div>
          {isOwnProfile && (
            <a
              href="/settings"
              className="rounded-full border border-gray-300 dark:border-zinc-600 px-4 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
            >
              Edit profile
            </a>
          )}
        </div>
        {user.bio && (
          <p className="mt-4 text-gray-700 dark:text-gray-300">{user.bio}</p>
        )}
        <div className="mt-4 flex gap-6">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-gray-900 dark:text-white">{userPosts.length}</span>
            <span className="text-gray-500 dark:text-gray-400 text-sm">posts</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="font-semibold text-gray-900 dark:text-white">{friendsTotal}</span>
            <span className="text-gray-500 dark:text-gray-400 text-sm">friends</span>
          </div>
        </div>
      </div>
      <div>
        {userPosts.length > 0 ? (
          userPosts.map((post, i) => (
            <div
              key={post.id}
              className="border-b border-gray-100 dark:border-zinc-700 px-4 py-3 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                  {post.author?.username[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 dark:text-white">{post.author?.username}</span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">
                      {formatDistanceToNow(post.createdAt, { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mt-1 break-words">{post.content}</p>
                  {post.imageUrl && (
                    <img
                      src={post.imageUrl}
                      alt="Post attachment"
                      className="mt-2 rounded-xl max-w-full max-h-80 object-cover"
                    />
                  )}
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {allLikes[i]?.length || 0} like{(allLikes[i]?.length || 0) !== 1 ? 's' : ''}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {(allReplies[i]?.length || 0)} repl{(allReplies[i]?.length || 0) !== 1 ? 'ies' : 'y'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-16 text-center text-gray-400 dark:text-gray-500">
            No posts yet
          </div>
        )}
      </div>
    </div>
  )
}
