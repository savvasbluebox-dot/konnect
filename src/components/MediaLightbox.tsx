'use client'

type MediaLightboxProps = {
  imageUrl?: string | null
  videoUrl?: string | null
  isOpen: boolean
  onClose: () => void
}

export default function MediaLightbox({ imageUrl, videoUrl, isOpen, onClose }: MediaLightboxProps) {
  if (!isOpen || (!imageUrl && !videoUrl)) return null

  return (
    <div
      className="fixed inset-0 z-[10000] bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      tabIndex={-1}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10"
      >
        <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Full view"
          className="max-w-full max-h-full rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      )}
      {videoUrl && (
        <video
          src={videoUrl}
          controls
          autoPlay
          className="max-w-full max-h-full rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      )}
    </div>
  )
}
