import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import ConversationList from '@/components/messages/ConversationList'

vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

vi.mock('date-fns', () => ({
  formatDistanceToNow: vi.fn(() => '1 hour ago'),
}))

describe('ConversationList', () => {
  const mockConversations = [
    {
      userId: 'u2',
      user: { id: 'u2', username: 'alice' },
      lastMessage: 'Hey there!',
      lastCreatedAt: Math.floor(Date.now() / 1000) - 3600,
    },
  ]

  it('shows empty state when no conversations', () => {
    render(<ConversationList conversations={[]} />)
    expect(screen.getByText('No messages yet')).toBeInTheDocument()
  })

  it('renders conversation items', () => {
    render(<ConversationList conversations={mockConversations} />)
    expect(screen.getByText('alice')).toBeInTheDocument()
    expect(screen.getByText('Hey there!')).toBeInTheDocument()
  })

  it('shows relative time', () => {
    render(<ConversationList conversations={mockConversations} />)
    expect(screen.getByText('1 hour ago')).toBeInTheDocument()
  })
})
