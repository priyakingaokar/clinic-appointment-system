import { cn } from '@/lib/utils'
import type { AppointmentStatus, FollowUpStatus } from '@/lib/types'

const STYLES: Record<AppointmentStatus | FollowUpStatus, string> = {
  pending: 'bg-warning/20 text-warning-foreground',
  confirmed: 'bg-primary/10 text-primary',
  completed: 'bg-success/15 text-success',
  cancelled: 'bg-destructive/10 text-destructive',
  upcoming: 'bg-chart-2/15 text-chart-2',
}

export function StatusBadge({ status, className }: { status: AppointmentStatus | FollowUpStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium capitalize',
        STYLES[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  )
}
