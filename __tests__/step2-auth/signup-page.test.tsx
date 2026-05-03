import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import SignupPage from '@/app/(auth)/signup/page'

describe('SignupPage', () => {
  it('renders signup form', async () => {
    render(<SignupPage />)
    expect(await screen.findByRole('heading', { name: 'Join Konnect' })).toBeInTheDocument()
    expect(await screen.findByLabelText('Username')).toBeInTheDocument()
    expect(await screen.findByLabelText('Email')).toBeInTheDocument()
    expect(await screen.findByLabelText('Password')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Create account' })).toBeInTheDocument()
  })

  it('has link to login page', async () => {
    render(<SignupPage />)
    const loginLink = await screen.findByRole('link', { name: 'Log in' })
    expect(loginLink).toHaveAttribute('href', '/login')
  })
})
