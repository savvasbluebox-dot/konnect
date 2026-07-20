'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { getNotifications, getUserNotifications, markAllNotificationsRead } from '@/server/actions/notifications'

const typeLabels: Record<string, string> = {
  like: 'liked your post',
  reply: 'replied to your post',
  friend_request: 'sent you a friend request',
  follow: 'started following you',
}

export default function NotificationBell() {
  const [count, setCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    const poll = async () => {
      try {
        const c = await getNotifications()
        setCount(typeof c === 'number' ? c : 0)
        const list = await getUserNotifications()
        setNotifications(list || [])
      } catch {}
    }
    poll()
    const interval = setInterval(poll, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleMarkAllRead = () => {
    markAllNotificationsRead()
    setCount(0)
  }

  const renderNotification = (n: any) => {
    const fromUser = n.fromUser
    const label = typeLabels[n.type] || n.type
    const timeAgo = new Date(n.createdAt).toLocaleDateString()

    return (
      <div
        key={n.id}
        className={`flex items-start gap-3 px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
          !n.isRead ? 'bg-blue-50/50' : ''
        }`}
      >
        <div className="flex-shrink-0">
          {fromUser?.avatarUrl ? (
            <img
              src={fromUser.avatarUrl}
              alt={fromUser.username}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
              {fromUser?.username?.[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-800">
            <span className="font-semibold">{fromUser?.username}</span>{' '}
            {label}
          </p>
          {n.post && n.post.content && (
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">
              {n.post.content}
            </p>
          )}
          <span className="text-xs text-gray-400">{timeAgo}</span>
        </div>
        {!n.isRead && (
          <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
        )}
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-full text-gray-600 hover:bg-gray-100 transition-colors"
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {count > 0 && (
          <span className="absolute top-0 right-0 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
          style={{ top: '60px', right: '16px', zIndex: 9999 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <h3 className="font-bold text-gray-900">Notifications</h3>
            {count > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium"
              >
                Mark all read
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-400 text-sm">
              No notifications yet
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              {notifications.map(renderNotification)}
            </div>
          )}
          <div className="border-t border-gray-200 px-4 py-2">
            <a
              href="/notifications"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium block text-center"
              onClick={() => setOpen(false)}
            >
              View all notifications
            </a>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
