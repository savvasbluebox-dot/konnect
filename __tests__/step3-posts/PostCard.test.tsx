import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import PostCard from '@/components/posts/PostCard'

vi.mock('date-fns', () => ({
  formatDistanceToNow: vi.fn(() => '2 hours ago'),
}))

describe('PostCard', () => {
  const defaultProps = {
    id: 'post-1',
    authorName: 'John Doe',
    authorUsername: 'johndoe',
    content: 'Hello world!',
    createdAt: Math.floor(Date.now() / 1000) - 7200,
    isOwner: false,
  }

  it('renders author info and content', () => {
    render(<PostCard {...defaultProps} />)
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('@johndoe')).toBeInTheDocument()
    expect(screen.getByText('Hello world!')).toBeInTheDocument()
  })

  it('shows delete button when isOwner is true', () => {
    render(<PostCard {...defaultProps} isOwner={true} />)
    expect(screen.getByText('Delete')).toBeInTheDocument()
  })

  it('hides delete button when isOwner is false', () => {
    render(<PostCard {...defaultProps} isOwner={false} />)
    expect(screen.queryByText('Delete')).not.toBeInTheDocument()
  })

  it('displays relative time', () => {
    render(<PostCard {...defaultProps} />)
    expect(screen.getByText('2 hours ago')).toBeInTheDocument()
  })

  it('renders avatar initial', () => {
    render(<PostCard {...defaultProps} />)
    const avatar = document.querySelector('.rounded-full')
    expect(avatar).toHaveTextContent('J')
  })
})
