'use client'

import { useRef, useState } from 'react'
import { sendMessage } from '@/server/actions/messages'

type MessageInputProps = {
  recipientId: string
}

export default function MessageInput({ recipientId }: MessageInputProps) {
  const imageInputRef = useRef<HTMLInputElement>(null)
  const [mediaPreview, setMediaPreview] = useState<string | null>(null)

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => setMediaPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const removeMedia = () => {
    setMediaPreview(null)
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  return (
    <form
      action={async (formData: FormData) => {
        formData.append('recipientId', recipientId)
        await sendMessage(formData)
        setMediaPreview(null)
        if (imageInputRef.current) imageInputRef.current.value = ''
      }}
      className="border-t bg-white p-3"
    >
      {mediaPreview && (
        <div className="relative mb-2 inline-block">
          <img
            src={mediaPreview}
            alt="Preview"
            className="h-16 w-16 rounded-lg object-cover border"
          />
          <button
            type="button"
            onClick={removeMedia}
            className="absolute -top-1 -right-1 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <input
          ref={imageInputRef}
          type="file"
          name="image"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => imageInputRef.current?.click()}
          className="p-2 rounded-full text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>
        <input
          name="content"
          type="text"
          placeholder="Type a message..."
          className="flex-1 rounded-full border border-gray-300 bg-gray-100 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
        />
        <button
          type="submit"
          className="rounded-full bg-gradient-to-r from-blue-500 to-purple-600 px-5 py-2 text-sm font-semibold text-white hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </form>
  )
}