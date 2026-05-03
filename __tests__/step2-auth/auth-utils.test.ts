import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword, generateId, generateToken } from '@/lib/auth'

describe('hashPassword', () => {
  it('produces consistent hash', async () => {
    const hash1 = await hashPassword('password123')
    const hash2 = await hashPassword('password123')
    expect(hash1).toBe(hash2)
  })

  it('produces different hashes for different passwords', async () => {
    const hash1 = await hashPassword('password123')
    const hash2 = await hashPassword('different')
    expect(hash1).not.toBe(hash2)
  })
})

describe('verifyPassword', () => {
  it('returns true for correct password', async () => {
    const hash = await hashPassword('password123')
    const valid = await verifyPassword('password123', hash)
    expect(valid).toBe(true)
  })

  it('returns false for wrong password', async () => {
    const hash = await hashPassword('password123')
    const valid = await verifyPassword('wrong', hash)
    expect(valid).toBe(false)
  })
})

describe('generateId', () => {
  it('generates unique IDs', () => {
    const id1 = generateId()
    const id2 = generateId()
    expect(id1).not.toBe(id2)
    expect(id1).toHaveLength(32)
  })
})

describe('generateToken', () => {
  it('generates unique tokens', () => {
    const token1 = generateToken()
    const token2 = generateToken()
    expect(token1).not.toBe(token2)
    expect(token1).toHaveLength(64)
  })
})
