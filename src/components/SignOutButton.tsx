'use client'

import { useRouter } from 'next/navigation'
import { signout } from '@/server/actions/auth'

export default function SignOutButton() {
  const router = useRouter()

  return (
    <form
      action={async () => {
        await signout()
        router.replace('/login')
      }}
    >
      <button
        type="submit"
        className="flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-all"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        Log out
      </button>
    </form>
  )
}