import { getSession } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'
import ComposeBox from '@/components/posts/ComposeBox'
import Timeline from '@/components/posts/Timeline'
import SearchBar from '@/components/SearchBar'
import ProfileDropdown from '@/components/ProfileDropdown'
import NotificationBell from '@/components/NotificationBell'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-zinc-900">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl main-content-constrained">
          <header className="sticky top-0 z-10 border-b border-gray-200/80 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent whitespace-nowrap">
                Home
              </h1>
              <div className="flex-1 max-w-xs">
                <SearchBar />
              </div>
              <div className="flex items-center gap-2">
                <NotificationBell />
                <div className="hidden sm:block">
                  <ProfileDropdown />
                </div>
              </div>
            </div>
          </header>
          <div className="border-b border-gray-100 dark:border-zinc-700 bg-white dark:bg-zinc-900">
            <ComposeBox />
          </div>
          <div className="bg-white dark:bg-zinc-900">
            <Timeline />
          </div>
          <div className="pb-20 phone-bottom-nav-spacer" />
        </div>
      </main>
    </div>
  )
}
