import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import ReplyCard from '@/components/posts/ReplyCard'

vi.mock('@/server/actions/replies', () => ({
  deleteReply: vi.fn(() => Promise.resolve()),
}))

vi.mock('date-fns', () => ({
  formatDistanceToNow: vi.fn(() => '10 minutes ago'),
}))

describe('ReplyCard', () => {
  const defaultProps = {
    id: 'reply-1',
    authorName: 'Jane Doe',
    authorUsername: 'janedoe',
    content: 'Great post!',
    createdAt: Math.floor(Date.now() / 1000) - 600,
    isOwner: false,
  }

  it('renders author info and content', () => {
    render(<ReplyCard {...defaultProps} />)
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()
    expect(screen.getByText('@janedoe')).toBeInTheDocument()
    expect(screen.getByText('Great post!')).toBeInTheDocument()
  })

  it('shows delete button when isOwner is true', () => {
    render(<ReplyCard {...defaultProps} isOwner={true} />)
    expect(screen.getByText('Delete')).toBeInTheDocument()
  })

  it('hides delete button when isOwner is false', () => {
    render(<ReplyCard {...defaultProps} isOwner={false} />)
    expect(screen.queryByText('Delete')).not.toBeInTheDocument()
  })

  it('displays relative time', () => {
    render(<ReplyCard {...defaultProps} />)
    expect(screen.getByText('10 minutes ago')).toBeInTheDocument()
  })

  it('renders avatar initial', () => {
    render(<ReplyCard {...defaultProps} />)
    const avatar = document.querySelector('.rounded-full')
    expect(avatar).toHaveTextContent('J')
  })
})
