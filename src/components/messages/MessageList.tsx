'use client'

import { useEffect, useState, useRef } from 'react'
import MessageCard from './MessageCard'
import MessageInput from './MessageInput'
import { getMessagesWithUser } from '@/server/actions/messages'

type MessageItem = {
  id: string
  content?: string | null
  imageUrl?: string | null
  createdAt: Date
  senderId: string
  sender: {
    username: string
  }
}

type MessageListProps = {
  messages: MessageItem[]
  currentUserId: string
  recipientId: string
}

export default function MessageList({
  messages,
  currentUserId,
  recipientId,
}: MessageListProps) {
  const [messageList, setMessageList] = useState(messages)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessageList(messages)
  }, [messages])

  useEffect(() => {
    const interval = setInterval(async () => {
      const fresh = await getMessagesWithUser(recipientId)
      setMessageList(fresh)
    }, 2000)

    return () => clearInterval(interval)
  }, [recipientId])

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight
    }
  }, [messageList])

  return (
    <div className="flex h-full flex-col message-list-container">
      <div className="flex-1 overflow-y-auto p-4" ref={scrollContainerRef}>
        {messageList.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-gray-400">No messages yet. Say hello!</p>
          </div>
        ) : (
          messageList.map((msg) => (
            <MessageCard
              key={msg.id}
              id={msg.id}
              content={msg.content}
              imageUrl={msg.imageUrl}
              createdAt={msg.createdAt}
              isOwn={msg.senderId === currentUserId}
              senderName={msg.sender.username}
            />
          ))
        )}
      </div>
      <MessageInput recipientId={recipientId} />
    </div>
  )
}
