import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import MessageInput from '@/components/messages/MessageInput'

vi.mock('@/server/actions/messages', () => ({
  sendMessage: vi.fn(() => Promise.resolve()),
}))

describe('MessageInput', () => {
  it('renders input and send button', () => {
    render(<MessageInput recipientId="u1" />)
    expect(screen.getByPlaceholderText('Type a message...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument()
  })
})
