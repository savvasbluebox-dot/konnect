import { getSession } from '@/lib/auth'
import Sidebar from '@/components/Sidebar'
import SignOutButton from '@/components/SignOutButton'
import { redirect } from 'next/navigation'

type Props = {
  children: React.ReactNode
}

export default async function ProfileLayout({ children }: Props) {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl">
          <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md px-4 py-3">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Profile
              </h1>
              <SignOutButton />
            </div>
          </header>
          {children}
          <div className="pb-20 phone-bottom-nav-spacer" />
        </div>
      </main>
    </div>
  )
}
