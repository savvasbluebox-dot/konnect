import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import LoginPage from '@/app/(auth)/login/page'

describe('LoginPage', () => {
  it('renders login form', async () => {
    render(<LoginPage />)
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    expect(await screen.findByLabelText('Email')).toBeInTheDocument()
    expect(await screen.findByLabelText('Password')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Log in' })).toBeInTheDocument()
  })

  it('has link to signup page', async () => {
    render(<LoginPage />)
    const signupLink = await screen.findByRole('link', { name: 'Sign up' })
    expect(signupLink).toHaveAttribute('href', '/signup')
  })
})
