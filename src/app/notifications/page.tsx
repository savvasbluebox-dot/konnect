import { getSession } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'
import ProfileDropdown from '@/components/ProfileDropdown'
import { getUserNotifications, markAllNotificationsRead } from '@/server/actions/notifications'
import { redirect } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'

export const dynamic = 'force-dynamic'

const typeLabels: Record<string, string> = {
  like: 'liked your post',
  reply: 'replied to your post',
  friend_request: 'sent you a friend request',
}

export default async function NotificationsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  const notifications = await getUserNotifications()

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-zinc-900">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl main-content-constrained">
          <header className="sticky top-0 z-10 border-b border-gray-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md">
            <div className="flex items-center justify-between px-4 py-3">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Notifications</h1>
              <div className="flex items-center gap-2">
                <form action={markAllNotificationsRead}>
                  <button type="submit" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                    Mark all read
                  </button>
                </form>
                <ProfileDropdown />
              </div>
            </div>
          </header>

          <div className="bg-white dark:bg-zinc-900">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-100 dark:from-blue-900/30 to-purple-100 dark:to-purple-900/30 flex items-center justify-center mb-4">
                  <svg className="h-10 w-10 text-blue-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No notifications</h3>
                <p className="text-sm text-gray-400 dark:text-gray-500">When someone interacts with your posts, you&apos;ll see it here.</p>
              </div>
            ) : (
              notifications.map((n: any) => {
                const fromUser = n.fromUser
                const label = typeLabels[n.type] || n.type
                return (
                  <div
                    key={n.id}
                    className={`flex items-start gap-3 px-4 py-3 border-b border-gray-100 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors ${
                      !n.isRead ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                    }`}
                  >
                    <div className="flex-shrink-0">
                      {fromUser?.avatarUrl ? (
                        <img src={fromUser.avatarUrl} alt={fromUser.username} className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                          {fromUser?.username?.[0]?.toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 dark:text-gray-200">
                        <a href={`/u/${fromUser?.username}`} className="font-semibold hover:underline">
                          {fromUser?.username}
                        </a>{' '}
                        {label}
                      </p>
                      {n.post && n.post.content && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 line-clamp-2">
                          {n.post.content}
                        </p>
                      )}
                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    {!n.isRead && (
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                    )}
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
