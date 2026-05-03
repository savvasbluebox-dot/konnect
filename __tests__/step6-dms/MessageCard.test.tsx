import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import MessageCard from '@/components/messages/MessageCard'

vi.mock('date-fns', () => ({
  formatDistanceToNow: vi.fn(() => '5 minutes ago'),
}))

describe('MessageCard', () => {
  const defaultProps = {
    content: 'Hello there!',
    createdAt: Math.floor(Date.now() / 1000) - 300,
    isOwn: false,
    senderName: 'alice',
  }

  it('renders message content', () => {
    render(<MessageCard {...defaultProps} />)
    expect(screen.getByText('Hello there!')).toBeInTheDocument()
  })

  it('shows relative time', () => {
    render(<MessageCard {...defaultProps} />)
    expect(screen.getByText('5 minutes ago')).toBeInTheDocument()
  })

  it('renders own message with gradient background', () => {
    render(<MessageCard {...defaultProps} isOwn={true} />)
    const bubble = document.querySelector('.from-blue-500.to-purple-600')
    expect(bubble).toBeInTheDocument()
  })

  it('renders received message with gray background', () => {
    render(<MessageCard {...defaultProps} isOwn={false} />)
    const bubble = document.querySelector('.bg-gray-100')
    expect(bubble).toBeInTheDocument()
  })
})
