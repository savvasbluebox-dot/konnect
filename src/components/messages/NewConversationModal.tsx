'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { searchUsers } from '@/server/actions/messages'

type User = {
  id: string
  username: string
  avatarUrl?: string | null
}

type NewConversationModalProps = {
  onClose: () => void
}

export default function NewConversationModal({ onClose }: NewConversationModalProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async (value: string) => {
    setQuery(value)
    if (value.length < 2) {
      setUsers([])
      return
    }
    setLoading(true)
    const results = await searchUsers(value)
    setUsers(results)
    setLoading(false)
  }

  const handleSelectUser = (user: User) => {
    router.push(`/messages/${user.id}`)
    onClose()
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="font-semibold text-gray-900">New Conversation</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-4">
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by username..."
          className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-400 text-sm">Searching...</div>
        ) : users.length > 0 ? (
          users.map((user) => (
            <button
              key={user.id}
              onClick={() => handleSelectUser(user)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.username}
                  className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                  {user.username[0]?.toUpperCase()}
                </div>
              )}
              <span className="font-medium text-gray-900">{user.username}</span>
            </button>
          ))
        ) : query.length >= 2 ? (
          <div className="p-4 text-center text-gray-400 text-sm">No users found</div>
        ) : (
          <div className="p-4 text-center text-gray-400 text-sm">Type at least 2 characters to search</div>
        )}
      </div>
    </div>
  )
}
