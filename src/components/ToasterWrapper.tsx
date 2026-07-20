'use client'

import { Toaster } from 'react-hot-toast'

export default function ToasterWrapper() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 3000,
        style: {
          background: '#363636',
          color: '#fff',
          borderRadius: '12px',
          fontSize: '14px',
        },
        success: {
          style: {
            background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
          },
        },
        error: {
          style: {
            background: '#EF4444',
          },
        },
      }}
    />
  )
}
