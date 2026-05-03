import { getSession } from '@/lib/auth'
import { getConversations } from '@/server/actions/messages'
import MessagesPageClient from '@/components/messages/MessagesPageClient'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function MessagesPage() {
  const session = await getSession()

  if (!session) {
    redirect('/login')
  }

  const conversations = await getConversations()

  return <MessagesPageClient conversations={conversations} />
}
