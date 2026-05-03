import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import LikeButton from '@/components/posts/LikeButton'

vi.mock('@/server/actions/likes', () => ({
  toggleLike: vi.fn(() => Promise.resolve()),
}))

describe('LikeButton', () => {
  it('shows like count', () => {
    render(<LikeButton postId="p1" isLiked={false} likeCount={5} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('shows heart icon when liked', () => {
    render(<LikeButton postId="p1" isLiked={true} likeCount={3} />)
    const svg = document.querySelector('svg')
    expect(svg).toHaveAttribute('fill', 'currentColor')
  })

  it('shows outline heart when not liked', () => {
    render(<LikeButton postId="p1" isLiked={false} likeCount={0} />)
    const svg = document.querySelector('svg')
    expect(svg).toHaveAttribute('fill', 'none')
  })

  it('renders form with submit button', () => {
    render(<LikeButton postId="p1" isLiked={false} likeCount={0} />)
    expect(document.querySelector('form')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
})
