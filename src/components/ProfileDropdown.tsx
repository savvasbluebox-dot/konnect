'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { usePathname, useRouter } from 'next/navigation'
import Form from 'next/form'
import { updateUsername, updateAvatar, updateBio, deleteAccount, getCurrentUser } from '@/server/actions/profile'
import { signout } from '@/server/actions/auth'

const presetAvatars = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12',
]

type UserProfile = {
  id: string
  username: string
  avatarUrl: string | null
  bio: string | null
}

export default function ProfileDropdown() {
  const pathname = usePathname()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'menu' | 'avatar' | 'username' | 'bio' | 'delete'>('menu')
  const [customPreview, setCustomPreview] = useState<string | null>(null)
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 })
  const [bioText, setBioText] = useState('')
  const btnRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getCurrentUser().then((u) => {
      if (u) {
        setUser(u)
        setBioText(u.bio || '')
      }
    })
  }, [pathname])

  const toggleDropdown = () => {
    if (open) {
      setOpen(false)
      setMode('menu')
      return
    }
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      const dropdownHeight = 300
      const belowVisible = rect.bottom + dropdownHeight > window.innerHeight
      setDropdownPos({
        top: belowVisible ? rect.top - dropdownHeight - 8 : rect.bottom + 8,
        left: rect.left,
      })
    }
    setOpen(true)
  }

  useEffect(() => {
    const handleClickOutside = (e: PointerEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node) && !btnRef.current?.contains(e.target as Node)) {
        setOpen(false)
        setMode('menu')
      }
    }
    if (open) {
      document.addEventListener('pointerdown', handleClickOutside)
    }
    return () => document.removeEventListener('pointerdown', handleClickOutside)
  }, [open])

  const handleCustomFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => setCustomPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleSaveBio = async () => {
    const formData = new FormData()
    formData.append('bio', bioText)
    await updateBio(formData)
    setMode('menu')
    if (user) setUser({ ...user, bio: bioText })
  }

  const renderAvatar = (size: 'sm' | 'lg') => {
    const sizeClass = size === 'lg' ? 'h-20 w-20 text-3xl' : 'h-10 w-10 text-sm'
    if (user?.avatarUrl) {
      return (
        <img
          src={user.avatarUrl}
          alt={user.username}
          className={`${sizeClass} rounded-full object-cover border-2 border-gray-200 dark:border-gray-600`}
        />
      )
    }
    return (
      <div className={`${sizeClass} rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center font-bold text-white shadow-md`}>
        {user?.username?.[0]?.toUpperCase() || '?'}
      </div>
    )
  }

  return (
    <div className="relative inline-block">
      <button
        ref={btnRef}
        onClick={toggleDropdown}
        className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full p-1 transition-colors cursor-pointer"
      >
        {renderAvatar('sm')}
      </button>

      {open && typeof document !== 'undefined' && createPortal(
        <div
          ref={dropdownRef}
          className="fixed w-72 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
          style={{ top: `${dropdownPos.top}px`, left: `${dropdownPos.left}px`, zIndex: 9999 }}
        >
          {mode === 'menu' && (
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4 pb-4 border-b dark:border-gray-700">
                {renderAvatar('lg')}
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-100">{user?.username}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">@{user?.username}</p>
                </div>
              </div>
              <button
                onClick={() => setMode('bio')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
              >
                <svg className="h-5 w-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span className="text-sm text-gray-700 dark:text-gray-300">Edit Bio</span>
              </button>
              <button
                onClick={() => setMode('avatar')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
              >
                <svg className="h-5 w-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-sm text-gray-700 dark:text-gray-300">Change Avatar</span>
              </button>
              <button
                onClick={() => setMode('username')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
              >
                <svg className="h-5 w-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-sm text-gray-700 dark:text-gray-300">Change Username</span>
              </button>
              <button
                onClick={() => setMode('delete')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left"
              >
                <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-sm text-red-600 font-medium">Delete Account</span>
              </button>
              <div className="border-t dark:border-gray-700 pt-2 mt-2">
                <SignOutBtn />
              </div>
            </div>
          )}

          {mode === 'bio' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">Edit Bio</h3>
                <button onClick={() => setMode('menu')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <textarea
                value={bioText}
                onChange={(e) => setBioText(e.target.value)}
                placeholder="Write something about yourself..."
                maxLength={200}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-gray-100 mb-2"
                rows={3}
              />
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400 dark:text-gray-500">{bioText.length}/200</span>
              </div>
              <button
                onClick={handleSaveBio}
                className="w-full rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2 text-sm font-medium text-white hover:from-blue-600 hover:to-purple-700 transition-all"
              >
                Save Bio
              </button>
            </div>
          )}

          {mode === 'avatar' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">Choose Avatar</h3>
                <button onClick={() => setMode('menu')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {presetAvatars.map((id) => (
                  <form key={id} action={updateAvatar}>
                    <input type="hidden" name="avatarType" value="preset" />
                    <input type="hidden" name="presetId" value={id} />
                    <button type="submit" className="h-14 w-14 rounded-full overflow-hidden border-2 border-gray-200 dark:border-gray-600 hover:border-blue-500 transition-colors">
                      <svg viewBox="0 0 100 100" className="h-full w-full">
                        <defs>
                          <linearGradient id={`g${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor={['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#6366F1', '#F97316', '#14B8A6', '#A855F7', '#EF4444', '#06B6D4', '#84CC16'][parseInt(id) - 1]} />
                            <stop offset="100%" stopColor={['#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#6366F1', '#F97316', '#14B8A6', '#A855F7', '#EF4444', '#06B6D4', '#84CC16', '#3B82F6'][parseInt(id) - 1]} />
                          </linearGradient>
                        </defs>
                        <rect width="100" height="100" fill={`url(#g${id})`} />
                        <circle cx="50" cy="35" r="15" fill="white" opacity="0.9" />
                        <circle cx="50" cy="35" r="12" fill="white" opacity="0.3" />
                        <ellipse cx="50" cy="80" rx="30" ry="25" fill="white" opacity="0.9" />
                      </svg>
                    </button>
                  </form>
                ))}
              </div>
              <div className="border-t dark:border-gray-700 pt-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Or upload your own</p>
                <Form action={updateAvatar}>
                  <input type="hidden" name="avatarType" value="custom" />
                  <label className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-400 cursor-pointer transition-colors">
                    <svg className="h-5 w-5 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {customPreview ? 'Change image' : 'Upload photo'}
                    </span>
                    <input
                      type="file"
                      name="customAvatar"
                      accept="image/*"
                      onChange={handleCustomFile}
                      className="hidden"
                      required
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={!customPreview}
                    className="mt-2 w-full rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2 text-sm font-medium text-white hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Set Custom Avatar
                  </button>
                </Form>
              </div>
            </div>
          )}

          {mode === 'username' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">Change Username</h3>
                <button onClick={() => setMode('menu')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form action={async (formData) => { await updateUsername(formData) }}>
                <input
                  name="username"
                  defaultValue={user?.username}
                  placeholder="New username"
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-gray-100 mb-2"
                  required
                  minLength={3}
                  maxLength={20}
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2 text-sm font-medium text-white hover:from-blue-600 hover:to-purple-700 transition-all"
                >
                  Update Username
                </button>
              </form>
            </div>
          )}

          {mode === 'delete' && (
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-red-600">Delete Account</h3>
                <button onClick={() => setMode('menu')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                This will permanently delete your account, all posts, messages, and data. This cannot be undone.
              </p>
              <button
                onClick={() => {
                  if (confirm('Are you absolutely sure? This will delete everything.')) {
                    deleteAccount()
                  }
                }}
                className="w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
              >
                Delete My Account
              </button>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  )
}

function SignOutBtn() {
  const router = useRouter()
  return (
    <form action={async () => { await signout(); router.replace('/login') }}>
      <button
        type="submit"
        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
      >
        <svg className="h-5 w-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        <span className="text-sm text-gray-700 dark:text-gray-300">Log out</span>
      </button>
    </form>
  )
}
