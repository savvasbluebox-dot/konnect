import Form from 'next/form'
import { getSession } from '@/lib/auth'
import { getFriends, addFriend, removeFriend } from '@/server/actions/friends'
import { searchUsers } from '@/server/actions/messages'
import Sidebar from '@/components/Sidebar'
import SignOutButton from '@/components/SignOutButton'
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

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl main-content-constrained h-screen flex flex-col">
          <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <a href="/messages">
                  <svg className="h-5 w-5 text-gray-600 hover:text-gray-900" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </a>
                <h1 className="text-xl font-bold text-gray-900">Friends</h1>
              </div>
              <div className="flex items-center gap-2">
                <ProfileDropdown />
                <SignOutButton />
              </div>
            </div>
            <Form action="/friends" className="mt-3">
              <input
                name="q"
                defaultValue={q}
                type="text"
                placeholder="Search users to add..."
                className="w-full rounded-full border border-gray-300 bg-gray-100 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </Form>
          </header>

          <div className="flex-1 overflow-y-auto">
            {searchResults.length > 0 && (
              <div className="border-b bg-gray-50 px-4 py-3">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Search Results</p>
               {searchResults.map((user) => (
                    <form key={user.id} action={addFriend} className="flex items-center justify-between py-2">
                      <input type="hidden" name="targetUserId" value={user.id} />
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                        {user.username[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900">{user.username}</span>
                    </div>
                    <button
                      type="submit"
                      className="rounded-full bg-blue-500 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-600 transition-colors"
                    >
                      Add Friend
                    </button>
                  </form>
                ))}
              </div>
            )}

            <div className="px-4 py-3">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                My Friends ({friends.length})
              </p>
              {friends.length === 0 ? (
                <p className="text-sm text-gray-400 py-4">No friends yet. Search for users above to add them!</p>
              ) : (
                friends.map((friend) => (
                  <div key={friend.id} className="flex items-center justify-between py-2">
                    <a
                      href={`/u/${friend.username}`}
                      className="flex items-center gap-3 hover:bg-gray-100 rounded-lg p-2 transition-colors flex-1"
                    >
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                        {friend.username[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{friend.username}</p>
                      </div>
                    </a>
                    <div className="flex items-center gap-2">
                      <a
                        href={`/messages/${friend.id}`}
                        className="rounded-full bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600 transition-colors"
                      >
                        Message
                      </a>
                      <form action={removeFriend}>
                        <input type="hidden" name="targetUserId" value={friend.id} />
                        <button
                          type="submit"
                          className="rounded-full bg-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-300 transition-colors"
                        >
                          Remove
                        </button>
                      </form>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="pb-20 phone-bottom-nav-spacer" />
        </div>
      </main>
    </div>
  )
}