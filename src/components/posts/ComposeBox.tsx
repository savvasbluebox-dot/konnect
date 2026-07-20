'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

const MAX_CHARS = 500

export default function ComposeBox() {
  const [content, setContent] = useState('')
  const [mediaPreview, setMediaPreview] = useState<string | null>(null)
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const handleMediaSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0]
    if (file) {
      setMediaType(type)
      const reader = new FileReader()
      reader.onload = () => setMediaPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }, [])

  const removeMedia = useCallback(() => {
    setMediaPreview(null)
    setMediaType(null)
    if (imageInputRef.current) imageInputRef.current.value = ''
    if (videoInputRef.current) videoInputRef.current.value = ''
  }, [])

  const charCount = content.length
  const charPercent = (charCount / MAX_CHARS) * 100
  const isOverLimit = charCount > MAX_CHARS

  const getCharColor = () => {
    if (isOverLimit) return 'text-red-500'
    if (charPercent > 90) return 'text-amber-500'
    return 'text-gray-400'
  }

  return (
    <form
      ref={formRef}
      action={async (formData: FormData) => {
        const trimmed = content.trim()
        if (!trimmed && !mediaPreview) return
        const { createPost } = await import('@/server/actions/posts')
        await createPost(formData)
        setContent('')
        setMediaPreview(null)
        setMediaType(null)
        if (imageInputRef.current) imageInputRef.current.value = ''
        if (videoInputRef.current) videoInputRef.current.value = ''
        textareaRef.current?.focus()
      }}
      className="p-4"
      onSubmit={(e) => {
        const form = e.target as HTMLFormElement
        const fd = new FormData(form)
        fd.set('content', content)
        form.requestSubmit()
      }}
    >
      <input type="hidden" name="content" value={content} />
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-md ring-2 ring-gray-100 dark:ring-zinc-700">
            ?
          </div>
        </div>
        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening?"
            className="w-full resize-none border-none bg-transparent text-lg placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none py-2 text-gray-900 dark:text-white"
            rows={3}
            maxLength={MAX_CHARS + 50}
          />
          {mediaPreview && mediaType === 'image' && (
            <div className="relative mt-2 rounded-2xl overflow-hidden border border-gray-100 dark:border-zinc-700">
              <img
                src={mediaPreview}
                alt="Preview"
                className="w-full max-h-72 object-cover"
              />
              <button
                type="button"
                onClick={removeMedia}
                className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
          {mediaPreview && mediaType === 'video' && (
            <div className="relative mt-2 rounded-2xl overflow-hidden border border-gray-100 dark:border-zinc-700">
              <video src={mediaPreview} controls className="w-full max-h-72" />
              <button
                type="button"
                onClick={removeMedia}
                className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-gray-100 dark:border-zinc-700 pt-3 mt-2">
            <div className="flex gap-1">
              <input
                ref={imageInputRef}
                type="file"
                name="image"
                accept="image/*"
                onChange={(e) => handleMediaSelect(e, 'image')}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="p-2 rounded-full text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                title="Add image"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </button>
              <input
                ref={videoInputRef}
                type="file"
                name="video"
                accept="video/*"
                onChange={(e) => handleMediaSelect(e, 'video')}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="p-2 rounded-full text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                title="Add video"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
              <button
                type="button"
                className="p-2 rounded-full text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                title="Add emoji"
                onClick={() => setContent(prev => prev + '😊')}
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414.168.75.375.75S10.5 10.164 10.5 9.75s-.168-.75-.375-.75-.375.336-.375.75zm4.5 0c0 .414.168.75.375.75s.375-.336.375-.75-.168-.75-.375-.75-.375.336-.375.75zM6 12a6 6 0 0012 0" />
                </svg>
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-medium ${getCharColor()}`}>
                {charCount}/{MAX_CHARS}
              </span>
              <button
                type="submit"
                disabled={isOverLimit || (!content.trim() && !mediaPreview)}
                className="rounded-full bg-gradient-to-r from-blue-500 to-purple-600 px-5 py-2 text-sm font-semibold text-white hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md hover:shadow-lg active:scale-95"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
