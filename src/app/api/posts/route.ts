import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { posts, sessions, users } from '@/db/schema'
import { generateId } from '@/lib/auth'
import fs from 'fs'
import path from 'path'

async function uploadFile(file: File): Promise<string> {
  const ext = file.name.split('.').pop() || 'bin'
  const filename = `${generateId()}.${ext}`
  const publicDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true })
  }
  const bytes = await file.arrayBuffer()
  fs.writeFileSync(path.join(publicDir, filename), Buffer.from(bytes))
  return `/uploads/${filename}`
}

async function getSessionFromRequest(req: NextRequest) {
  const token = req.cookies.get('session')?.value
  if (!token) return null

  const sessionRow = await db.query.sessions.findFirst({
    where: eq(sessions.token, token),
  })
  if (!sessionRow) return null

  if (sessionRow.expiresAt < new Date()) {
    await db.delete(sessions).where(eq(sessions.id, sessionRow.id))
    return null
  }

  const user = await db.query.users.findFirst({
    where: eq(users.id, sessionRow.userId),
  })
  if (!user) return null

  return { user, session: sessionRow }
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await req.formData()
  const content = formData.get('content') as string
  const imageFile = formData.get('image') as File | null
  const videoFile = formData.get('video') as File | null

  if ((!content || content.trim().length === 0) && (!imageFile || imageFile.size === 0) && (!videoFile || videoFile.size === 0)) {
    return NextResponse.json({ error: 'Empty post' }, { status: 400 })
  }

  let imageUrl: string | undefined
  let videoUrl: string | undefined
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadFile(imageFile)
  }
  if (videoFile && videoFile.size > 0) {
    videoUrl = await uploadFile(videoFile)
  }

  await db.insert(posts).values({
    id: generateId(),
    authorId: session.user.id,
    content: content.trim(),
    imageUrl,
    videoUrl,
    createdAt: new Date(),
  })

  return NextResponse.redirect(new URL('/', req.url))
}
