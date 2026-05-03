import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import SettingsClient from '@/components/SettingsClient'

export default async function SettingsPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl main-content-constrained">
          <SettingsClient />
          <div className="pb-20 phone-bottom-nav-spacer" />
        </div>
      </main>
    </div>
  )
}
