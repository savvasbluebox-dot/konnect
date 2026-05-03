'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { searchUsers } from '@/server/actions/messages'

type User = {
  id: string
  username: string
}

export default function SearchBar() {
  const [query, setQuery] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [showResults, setShowResults] = useState(false)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const handleClickOutside = (e: PointerEvent) => {
      if (resultsRef.current && !resultsRef.current.contains(e.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener('pointerdown', handleClickOutside)
    return () => document.removeEventListener('pointerdown', handleClickOutside)
  }, [])

  const handleSearch = async (value: string) => {
    setQuery(value)
    if (value.length < 2) {
      setUsers([])
      setShowResults(false)
      return
    }
    setShowResults(true)
    setLoading(true)
    const results = await searchUsers(value)
    setUsers(results)
    setLoading(false)
  }

  const handleSelectUser = (username: string) => {
    setShowResults(false)
    setQuery('')
    router.push(`/u/${username}`)
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={() => query.length >= 2 && setShowResults(true)}
        placeholder="Search users..."
        className="w-full rounded-full border border-gray-300 bg-gray-100 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
      />
      {showResults && query.length >= 2 && (
        <div
          ref={resultsRef}
          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-200 shadow-xl z-50 overflow-hidden"
        >
          {loading ? (
            <div className="px-4 py-3 text-sm text-gray-400">Searching...</div>
          ) : users.length > 0 ? (
            users.map((user) => (
              <button
                key={user.id}
                onClick={() => handleSelectUser(user.username)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {user.username[0]?.toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-900">{user.username}</span>
              </button>
            ))
          ) : (
            <div className="px-4 py-3 text-sm text-gray-400">No users found</div>
          )}
        </div>
      )}
    </div>
  )
}
