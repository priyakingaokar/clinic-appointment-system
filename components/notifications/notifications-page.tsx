import { getSession } from '@/lib/auth'
import { PageHeader, Panel } from '@/components/dashboard/page-header'
import { Pagination, pageRange, parsePage } from '@/components/dashboard/pagination'
import { MarkAllReadButton, NotificationList } from '@/components/notifications/notification-list'
import type { Notification } from '@/lib/types'

export async function NotificationsPage({ basePath, searchParams }: { basePath: string; searchParams: Record<string, string | string[] | undefined> }) {
  const session = await getSession()
  if (!session) return null
  const page = parsePage(searchParams.page)
  const filter = searchParams.filter === 'unread' ? 'unread' : 'all'
  const [from, to] = pageRange(page)

  let query = session.supabase
    .from('notifications')
    .select('id, title, message, type, is_read, created_at', { count: 'exact' })
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false })
    .range(from, to)
  if (filter === 'unread') query = query.eq('is_read', false)
  const [{ data, count }, { count: unread }] = await Promise.all([
    query,
    session.supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', session.user.id).eq('is_read', false),
  ])

  const tab = (value: string, label: string) => (
    <a
      href={value === 'all' ? basePath : `${basePath}?filter=${value}`}
      aria-current={filter === value ? 'page' : undefined}
      className={
        filter === value
          ? 'rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground'
          : 'rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted'
      }
    >
      {label}
    </a>
  )

  return (
    <>
      <PageHeader title="Notifications" description="Appointment confirmations, cancellations, and reminders before upcoming visits.">
        <MarkAllReadButton disabled={!unread} />
      </PageHeader>
      <Panel
        title={`${unread ?? 0} unread`}
        action={
          <nav aria-label="Notification filter" className="flex gap-1">
            {tab('all', 'All')}
            {tab('unread', 'Unread')}
          </nav>
        }
      >
        <NotificationList items={(data ?? []) as Notification[]} />
        <Pagination basePath={basePath} params={searchParams} page={page} total={count ?? 0} />
      </Panel>
    </>
  )
}
