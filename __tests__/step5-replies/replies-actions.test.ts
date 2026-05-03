import { describe, it, expect, vi } from 'vitest'
import Database from 'better-sqlite3'
import path from 'path'

describe('Replies actions', () => {
  let db: Database.Database

  it('replies table exists', () => {
    db = new Database(path.join(process.cwd(), 'dev.db'))
    const tables = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='replies'"
      )
      .all()
    expect(tables.length).toBe(1)
    expect(tables[0].name).toBe('replies')
    db.close()
  })

  it('getRepliesByPost returns array', async () => {
    const { getRepliesByPost } = await import('@/server/actions/replies')
    const replies = await getRepliesByPost('nonexistent-post-id')
    expect(Array.isArray(replies)).toBe(true)
  })

  it('getRepliesByPost with no replies returns empty array', async () => {
    const { getRepliesByPost } = await import('@/server/actions/replies')
    const replies = await getRepliesByPost('nonexistent-post-123')
    expect(replies).toEqual([])
  })
})
