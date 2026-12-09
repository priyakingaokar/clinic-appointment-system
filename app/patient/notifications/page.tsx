import type { Metadata } from 'next'
import { NotificationsPage } from '@/components/notifications/notifications-page'

export const metadata: Metadata = { title: 'Notifications' }

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <NotificationsPage basePath="/patient/notifications" searchParams={await searchParams} />
}
