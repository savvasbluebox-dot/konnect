'use client'

import { useState } from 'react'
import { usePhoneMode } from '@/components/PhoneModeProvider'
import SignOutButton from '@/components/SignOutButton'
import ProfileDropdown from '@/components/ProfileDropdown'
import DarkModeToggle from '@/components/DarkModeToggle'
import { updateBio } from '@/server/actions/profile'
import { getBlockedUsers, unblockUser } from '@/server/actions/blocked_users'

export default function SettingsClient() {
  const { enabled, toggle, deviceType } = usePhoneMode()
  const [bio, setBio] = useState('')
  const [bioSaved, setBioSaved] = useState(false)
  const [bioEditing, setBioEditing] = useState(false)
  const [blockedUsers, setBlockedUsers] = useState<Array<{ id: string; username: string }>>([])
  const [showBlocked, setShowBlocked] = useState(false)
  const [loadingBlocked, setLoadingBlocked] = useState(false)

  const handleSaveBio = async () => {
    const formData = new FormData()
    formData.append('bio', bio)
    await updateBio(formData)
    setBioSaved(true)
    setTimeout(() => setBioSaved(false), 2000)
  }

  const loadBlockedUsers = async () => {
    setLoadingBlocked(true)
    const users = await getBlockedUsers()
    setBlockedUsers(users)
    setLoadingBlocked(false)
  }

  const handleUnblock = async (userId: string) => {
    await unblockUser(userId)
    setBlockedUsers((prev) => prev.filter((u) => u.id !== userId))
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md px-4 py-3 dark:border-gray-700 dark:bg-gray-900/80">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent whitespace-nowrap">
            Settings
          </h1>
          <div className="flex items-center gap-2">
            <ProfileDropdown />
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div className="p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Appearance</h2>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Dark Mode</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Switch between light, dark, and system themes</p>
            </div>
            <DarkModeToggle />
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone Layout</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Constrain content to phone-size width with bottom navigation</p>
            </div>
            <button
              onClick={toggle}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                enabled ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-600'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className={`mt-3 p-3 rounded-lg text-xs ${enabled ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-gray-50 text-gray-500 dark:bg-gray-800 dark:text-gray-400'}`}>
            {enabled
              ? 'Phone mode active — content is constrained and sidebar is hidden. Use the bottom bar to navigate.'
              : 'Enable phone layout to see a mobile-style view with bottom navigation bar.'}
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div className="p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Profile</h2>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Bio</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Tell us about yourself</p>
            </div>
            <button
              onClick={() => setBioEditing(!bioEditing)}
              className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium"
            >
              {bioEditing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {bioEditing && (
            <div className="mt-3">
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write something about yourself..."
                maxLength={200}
                className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                rows={3}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400 dark:text-gray-500">{bio.length}/200</span>
                <div className="flex items-center gap-2">
                  {bioSaved && (
                    <span className="text-xs text-green-500">Saved!</span>
                  )}
                  <button
                    onClick={handleSaveBio}
                    className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-1.5 text-xs font-medium text-white hover:from-blue-600 hover:to-purple-700 transition-all"
                  >
                    Save Bio
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div className="p-5">
          <button
            onClick={() => {
              setShowBlocked(!showBlocked)
              if (!showBlocked) loadBlockedUsers()
            }}
            className="flex items-center justify-between w-full py-1"
          >
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Blocked Users</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{blockedUsers.length} users blocked</p>
            </div>
            <svg
              className={`h-5 w-5 text-gray-400 transition-transform ${showBlocked ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showBlocked && (
            <div className="mt-3 space-y-2">
              {loadingBlocked ? (
                <p className="text-xs text-gray-400 dark:text-gray-500">Loading...</p>
              ) : blockedUsers.length === 0 ? (
                <p className="text-xs text-gray-400 dark:text-gray-500 py-2">No blocked users</p>
              ) : (
                blockedUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                        {user.username[0]?.toUpperCase()}
                      </div>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{user.username}</span>
                    </div>
                    <button
                      onClick={() => handleUnblock(user.id)}
                      className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-300 transition-colors dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                    >
                      Unblock
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div className="p-5">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">About</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Device</span>
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100 capitalize">{deviceType}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Version</span>
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">1.0.0</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">App</span>
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">Konnect</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
