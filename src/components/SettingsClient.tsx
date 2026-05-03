'use client'

import { usePhoneMode } from '@/components/PhoneModeProvider'
import SignOutButton from '@/components/SignOutButton'
import ProfileDropdown from '@/components/ProfileDropdown'

export default function SettingsClient() {
  const { enabled, toggle, deviceType } = usePhoneMode()

  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur-md px-4 py-3">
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

      <div className="bg-white border-b">
        <div className="p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Appearance</h2>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-700">Phone Layout</p>
              <p className="text-xs text-gray-400 mt-0.5">Constrain content to phone-size width with bottom navigation</p>
            </div>
            <button
              onClick={toggle}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                enabled ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className={`mt-3 p-3 rounded-lg text-xs ${enabled ? 'bg-blue-50 text-blue-700' : 'bg-gray-50 text-gray-500'}`}>
            {enabled
              ? 'Phone mode active — content is constrained and sidebar is hidden. Use the bottom bar to navigate.'
              : 'Enable phone layout to see a mobile-style view with bottom navigation bar.'}
          </div>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">About</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Device</span>
              <span className="text-sm font-medium text-gray-900 capitalize">{deviceType}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Version</span>
              <span className="text-sm font-medium text-gray-900">1.0.0</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">App</span>
              <span className="text-sm font-medium text-gray-900">Konnect</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}