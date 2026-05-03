import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import ReplyList from '@/components/posts/ReplyList'

vi.mock('@/server/actions/replies', () => ({
  createReply: vi.fn(() => Promise.resolve()),
  deleteReply: vi.fn(() => Promise.resolve()),
}))

vi.mock('date-fns', () => ({
  formatDistanceToNow: vi.fn(() => '5 minutes ago'),
}))

describe('ReplyList', () => {
  const mockReplies = [
    {
      id: 'r1',
      postId: 'p1',
      authorId: 'u1',
      content: 'Nice!',
      createdAt: Math.floor(Date.now() / 1000) - 300,
      author: {
        id: 'u1',
        username: 'alice',
        email: 'alice@test.com',
        passwordHash: 'hash',
        createdAt: 0,
      },
    },
  ]

  it('renders reply form with textarea and button', () => {
    render(<ReplyList postId="p1" replies={mockReplies} currentUserId="u2" />)
    expect(screen.getByPlaceholderText('Reply...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /reply/i })).toBeInTheDocument()
  })

  it('renders replies', () => {
    render(<ReplyList postId="p1" replies={mockReplies} currentUserId="u2" />)
    expect(screen.getByText('Nice!')).toBeInTheDocument()
    expect(screen.getByText('alice')).toBeInTheDocument()
  })

  it('shows no replies when empty', () => {
    render(<ReplyList postId="p1" replies={[]} currentUserId="u2" />)
    expect(screen.getByPlaceholderText('Reply...')).toBeInTheDocument()
    expect(screen.queryByText('Nice!')).not.toBeInTheDocument()
  })

  it('marks reply owner correctly', () => {
    render(<ReplyList postId="p1" replies={mockReplies} currentUserId="u1" />)
    expect(screen.getByText('Delete')).toBeInTheDocument()
  })
})
