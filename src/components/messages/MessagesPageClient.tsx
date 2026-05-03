'use client'

import { useState } from 'react'
import Sidebar from '@/components/Sidebar'
import SignOutButton from '@/components/SignOutButton'
import ProfileDropdown from '@/components/ProfileDropdown'
import ConversationList from '@/components/messages/ConversationList'
import NewConversationModal from '@/components/messages/NewConversationModal'

type ConversationItem = {
  userId: string
  user: {
    id: string
    username: string
    avatarUrl?: string | null
  } | null
  lastMessage: string | null
  lastCreatedAt: Date
}

type MessagesPageClientProps = {
  conversations: ConversationItem[]
}

export default function MessagesPageClient({ conversations }: MessagesPageClientProps) {
  const [showNewConversation, setShowNewConversation] = useState(false)

  if (showNewConversation) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1">
          <div className="mx-auto max-w-2xl main-content-constrained h-screen flex flex-col">
            <div className="flex-1 overflow-hidden bg-white">
              <NewConversationModal onClose={() => setShowNewConversation(false)} />
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl main-content-constrained h-screen flex flex-col">
          <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
                  <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h1 className="text-xl font-bold text-gray-900">Messages</h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowNewConversation(true)}
                  className="rounded-full bg-gradient-to-r from-blue-500 to-purple-600 p-2 text-white hover:from-blue-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                </button>
                <ProfileDropdown />
                <SignOutButton />
              </div>
            </div>
          </header>
          <div className="flex-1 overflow-hidden bg-white">
            <ConversationList conversations={conversations} />
          </div>
          <div className="pb-20 phone-bottom-nav-spacer" />
        </div>
      </main>
    </div>
  )
}