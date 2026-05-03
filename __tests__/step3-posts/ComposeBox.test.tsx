import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ComposeBox from '@/components/posts/ComposeBox'

describe('ComposeBox', () => {
  it('renders textarea and submit button', () => {
    render(<ComposeBox />)
    expect(screen.getByPlaceholderText("What's happening?")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Post' })).toBeInTheDocument()
  })

  it('has textarea with name "content"', () => {
    render(<ComposeBox />)
    const textarea = screen.getByPlaceholderText("What's happening?")
    expect(textarea).toHaveAttribute('name', 'content')
  })
})
