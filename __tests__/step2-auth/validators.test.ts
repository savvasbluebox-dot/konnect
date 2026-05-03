import { describe, it, expect } from 'vitest'
import { signupSchema, signinSchema } from '@/lib/validators'

describe('signupSchema', () => {
  it('accepts valid input', () => {
    const result = signupSchema.safeParse({
      username: 'johndoe',
      email: 'john@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects short username', () => {
    const result = signupSchema.safeParse({
      username: 'ab',
      email: 'john@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid email', () => {
    const result = signupSchema.safeParse({
      username: 'johndoe',
      email: 'not-an-email',
      password: 'password123',
    })
    expect(result.success).toBe(false)
  })

  it('rejects short password', () => {
    const result = signupSchema.safeParse({
      username: 'johndoe',
      email: 'john@example.com',
      password: 'abc',
    })
    expect(result.success).toBe(false)
  })

  it('rejects username with special chars', () => {
    const result = signupSchema.safeParse({
      username: 'john@doe',
      email: 'john@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(false)
  })
})

describe('signinSchema', () => {
  it('accepts valid input', () => {
    const result = signinSchema.safeParse({
      email: 'john@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid email', () => {
    const result = signinSchema.safeParse({
      email: 'not-an-email',
      password: 'password123',
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty password', () => {
    const result = signinSchema.safeParse({
      email: 'john@example.com',
      password: '',
    })
    expect(result.success).toBe(false)
  })
})
