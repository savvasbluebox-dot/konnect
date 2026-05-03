'use client'

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'

type DeviceType = 'iphone' | 'samsung' | 'android' | 'desktop'

interface PhoneModeContextType {
  enabled: boolean
  toggle: () => void
  deviceType: DeviceType
}

const PhoneModeContext = createContext<PhoneModeContextType>({
  enabled: false,
  toggle: () => {},
  deviceType: 'desktop',
})

export const usePhoneMode = () => useContext(PhoneModeContext)

function detectDevice(): DeviceType {
  if (typeof window === 'undefined') return 'desktop'
  const ua = navigator.userAgent
  
  const iphoneMatch = ua.match(/iPhone|iPad/i)
  if (iphoneMatch) return 'iphone'
  
  const samsungMatch = ua.match(/SM-\w{4,}/i)
  if (samsungMatch) return 'samsung'
  
  if (/Android/i.test(ua)) return 'android'
  
  return 'desktop'
}

function isMobileDevice() {
  if (typeof window === 'undefined') return false
  return window.innerWidth < 768 || ('ontouchstart' in window && window.innerWidth < 1024)
}

export default function PhoneModeProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false)
  const [deviceType, setDeviceType] = useState<DeviceType>('desktop')

  useEffect(() => {
    const device = detectDevice()
    setDeviceType(device)

    let stored = null
    try {
      stored = localStorage?.getItem('phoneMode') ?? null
    } catch {
      stored = null
    }
    const autoEnable = stored === 'true' || isMobileDevice()

    if (autoEnable) {
      setEnabled(true)
      document.documentElement.classList.add('phone-mode')
    }

    document.documentElement.classList.add(`device-${device}`)
  }, [])

  const toggle = () => {
    const next = !enabled
    setEnabled(next)
    try {
      localStorage?.setItem('phoneMode', String(next))
    } catch {
      // localStorage unavailable
    }
    if (next) {
      document.documentElement.classList.add('phone-mode')
    } else {
      document.documentElement.classList.remove('phone-mode')
    }
  }

  return (
    <PhoneModeContext.Provider value={{ enabled, toggle, deviceType }}>
      {children}
    </PhoneModeContext.Provider>
  )
}