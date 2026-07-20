import { getSession } from '@/lib/auth'
import { getFriends, sendFriendRequest, removeFriend, acceptFriendRequest, declineFriendRequest, getFriendRequests } from '@/server/actions/friends'
import { searchUsers } from '@/server/actions/messages'
import { getBlockedUsers, unblockUser, blockUser } from '@/server/actions/blocked_users'
import Sidebar from '@/components/Sidebar'
import ProfileDropdown from '@/components/ProfileDropdown'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

type Props = {
  searchParams: Promise<{ q?: string }>
}

export default async function FriendsPage({ searchParams }: Props) {
  const session = await getSession()
  if (!session) redirect('/login')

  const friends = await getFriends()
  const { q } = await searchParams
  const searchResults = q ? await searchUsers(q) : []
  const { incoming, outgoing } = await getFriendRequests()
  const blockedUsers = await getBlockedUsers()

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-zinc-900">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl main-content-constrained h-screen flex flex-col">
          <header className="sticky top-0 z-10 border-b border-gray-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <a href="/">
                  <svg className="h-5 w-5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </a>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Friends</h1>
              </div>
              <ProfileDropdown />
            </div>
            <form action="/friends" className="mt-3">
              <input
                name="q"
                defaultValue={q}
                type="text"
                placeholder="Search users to add..."
                className="w-full rounded-full border border-gray-300 dark:border-zinc-600 bg-gray-100 dark:bg-zinc-800 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-zinc-900 text-gray-900 dark:text-white"
              />
            </form>
          </header>

          <div className="flex-1 overflow-y-auto">
            {searchResults.length > 0 && (
              <div className="border-b border-gray-100 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 px-4 py-3">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Search Results</p>
                {searchResults.map((user: any) => (
                  <form key={user.id} action={sendFriendRequest} className="flex items-center justify-between py-2">
                    <input type="hidden" name="targetUserId" value={user.id} />
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                        {user.username[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{user.username}</span>
                    </div>
                    <button
                      type="submit"
                      className="rounded-full bg-blue-500 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-600 transition-colors"
                    >
                      Send Request
                    </button>
                  </form>
                ))}
              </div>
            )}

            {incoming.length > 0 && (
              <div className="border-b border-gray-100 dark:border-zinc-700 px-4 py-3">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Incoming Requests ({incoming.length})
                </p>
                {incoming.map((user: any) => (
                  <div key={user.id} className="flex items-center justify-between py-2">
                    <a href={`/u/${user.username}`} className="flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg p-2 transition-colors flex-1">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                        {user.username[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{user.username}</span>
                    </a>
                    <div className="flex items-center gap-2">
                      <form action={() => acceptFriendRequest(user.id)}>
                        <button type="submit" className="rounded-full bg-green-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-600 transition-colors">
                          Accept
                        </button>
                      </form>
                      <form action={() => declineFriendRequest(user.id)}>
                        <button type="submit" className="rounded-full bg-gray-200 dark:bg-zinc-700 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-zinc-600 transition-colors">
                          Decline
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {outgoing.length > 0 && (
              <div className="border-b border-gray-100 dark:border-zinc-700 px-4 py-3">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Sent Requests ({outgoing.length})
                </p>
                {outgoing.map((user: any) => (
                  <div key={user.id} className="flex items-center justify-between py-2">
                    <a href={`/u/${user.username}`} className="flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg p-2 transition-colors flex-1">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                        {user.username[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{user.username}</span>
                    </a>
                    <span className="text-xs text-gray-400 dark:text-gray-500">Pending</span>
                  </div>
                ))}
              </div>
            )}

            <div className="px-4 py-3">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                My Friends ({friends.length})
              </p>
              {friends.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 py-4">No friends yet. Search for users above to send requests!</p>
              ) : (
                friends.map((friend: any) => (
                  <div key={friend.id} className="flex items-center justify-between py-2">
                    <a href={`/u/${friend.username}`} className="flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg p-2 transition-colors flex-1">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                        {friend.username[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{friend.username}</p>
                      </div>
                    </a>
                    <div className="flex items-center gap-2">
                      <a href={`/messages/${friend.id}`} className="rounded-full bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600 transition-colors">
                        Message
                      </a>
                      <form action={removeFriend}>
                        <input type="hidden" name="targetUserId" value={friend.id} />
                        <button type="submit" className="rounded-full bg-gray-200 dark:bg-zinc-700 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-zinc-600 transition-colors">
                          Remove
                        </button>
                      </form>
                      <form action={() => blockUser(friend.id)}>
                        <button type="submit" className="rounded-full bg-red-100 dark:bg-red-900/30 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors">
                          Block
                        </button>
                      </form>
                    </div>
                  </div>
                ))
              )}
            </div>

            {blockedUsers.length > 0 && (
              <div className="border-t border-gray-100 dark:border-zinc-700 px-4 py-3">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Blocked Users ({blockedUsers.length})
                </p>
                {blockedUsers.map((user: any) => (
                  <div key={user.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-red-400 to-orange-500 flex items-center justify-center text-sm font-bold text-white">
                        {user.username[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{user.username}</span>
                    </div>
                    <form action={() => unblockUser(user.id)}>
                      <button type="submit" className="rounded-full bg-gray-200 dark:bg-zinc-700 px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-zinc-600 transition-colors">
                        Unblock
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="pb-20 phone-bottom-nav-spacer" />
        </div>
      </main>
    </div>
  )
}
