'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { BellOff, BellRing, CalendarCheck, CalendarX2, CheckCheck, Info, Repeat, Trash2, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/dashboard/page-header'
import { deleteNotification, markAllNotificationsRead, markNotificationRead } from '@/lib/actions/account'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Notification } from '@/lib/types'

const ICONS: Record<string, { icon: LucideIcon; cls: string }> = {
  booking: { icon: CalendarCheck, cls: 'bg-primary/10 text-primary' },
  confirmation: { icon: CalendarCheck, cls: 'bg-success/15 text-success' },
  cancellation: { icon: CalendarX2, cls: 'bg-destructive/10 text-destructive' },
  reminder: { icon: BellRing, cls: 'bg-warning/20 text-warning-foreground' },
  follow_up: { icon: Repeat, cls: 'bg-chart-2/15 text-chart-2' },
  info: { icon: Info, cls: 'bg-muted text-muted-foreground' },
}

function Item({ n, compact }: { n: Notification; compact?: boolean }) {
  const [pending, startTransition] = useTransition()
  const meta = ICONS[n.type] ?? ICONS.info
  return (
    <li className={cn('flex gap-3 px-5 py-4', !n.is_read && 'bg-accent/50')}>
      <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', meta.cls)}>
        <meta.icon className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">
            {n.title}
            {!n.is_read && <span className="sr-only"> (unread)</span>}
          </p>
          <time className="shrink-0 text-xs text-muted-foreground" dateTime={n.created_at}>
            {formatDateTime(n.created_at)}
          </time>
        </div>
        <p className={cn('text-sm leading-relaxed text-muted-foreground', compact && 'line-clamp-2')}>{n.message}</p>
        {!compact && (
          <div className="mt-1 flex gap-1">
            {!n.is_read && (
              <Button
                variant="ghost"
                size="xs"
                disabled={pending}
                onClick={() => startTransition(async () => void (await markNotificationRead(n.id)))}
              >
                <CheckCheck aria-hidden="true" /> Mark read
              </Button>
            )}
            <Button
              variant="ghost"
              size="xs"
              disabled={pending}
              className="text-muted-foreground"
              onClick={() =>
                startTransition(async () => {
                  const res = await deleteNotification(n.id)
                  if (res.ok) toast.success(res.message)
                })
              }
            >
              <Trash2 aria-hidden="true" /> Remove
            </Button>
          </div>
        )}
      </div>
    </li>
  )
}

export function NotificationList({ items, compact }: { items: Notification[]; compact?: boolean }) {
  if (!items.length) return <EmptyState icon={BellOff} title="You’re all caught up" description="Booking confirmations, cancellations and reminders will appear here." />
  return (
    <ul className="flex flex-col divide-y">
      {items.map((n) => (
        <Item key={n.id} n={n} compact={compact} />
      ))}
    </ul>
  )
}

export function MarkAllReadButton({ disabled }: { disabled: boolean }) {
  const [pending, startTransition] = useTransition()
  return (
    <Button
      variant="outline"
      size="sm"
      className="h-9"
      disabled={disabled || pending}
      onClick={() =>
        startTransition(async () => {
          const res = await markAllNotificationsRead()
          if (res.ok) toast.success(res.message)
        })
      }
    >
      <CheckCheck aria-hidden="true" /> Mark all as read
    </Button>
  )
}
