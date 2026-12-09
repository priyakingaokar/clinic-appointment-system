'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { CalendarClock, CheckCheck, History, Loader2, Repeat, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { EmptyState } from '@/components/dashboard/page-header'
import { DoctorAvatar } from '@/components/doctors/doctor-card'
import { FollowUpScheduleDialog } from '@/components/follow-ups/follow-up-schedule-dialog'
import { updateFollowUpStatus } from '@/lib/actions/follow-ups'
import { formatDate, formatTime, initials, todayISO } from '@/lib/format'
import type { FollowUpDetail, FollowUpStatus, Role } from '@/lib/types'

function daysUntil(iso: string) {
  const diff = Math.round((new Date(`${iso}T00:00:00Z`).getTime() - new Date(`${todayISO()}T00:00:00Z`).getTime()) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff > 1) return `In ${diff} days`
  return `${Math.abs(diff)} days ago`
}

function FollowUpItem({ f, role }: { f: FollowUpDetail; role: Role }) {
  const [pending, startTransition] = useTransition()
  const [reschedule, setReschedule] = useState(false)

  function setStatus(status: FollowUpStatus) {
    startTransition(async () => {
      const res = await updateFollowUpStatus(f.id, status)
      if (res.ok) toast.success(res.message)
      else toast.error(res.error)
    })
  }

  const counterpart = role === 'patient' ? f.doctor_name : f.patient_name

  return (
    <li className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        {role === 'patient' ? (
          <DoctorAvatar src={f.doctor_image} name={f.doctor_name ?? ''} className="size-12" />
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-sm font-semibold text-accent-foreground">{initials(f.patient_name)}</span>
        )}
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-foreground">{counterpart}</p>
            <StatusBadge status={f.status} />
          </div>
          <p className="flex items-center gap-1.5 text-sm text-foreground">
            <CalendarClock className="size-4 text-primary" aria-hidden="true" />
            {formatDate(f.follow_up_date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · {formatTime(f.follow_up_time)}
            {f.status === 'upcoming' && <span className="text-xs font-medium text-primary">({daysUntil(f.follow_up_date)})</span>}
          </p>
          {f.notes && <p className="text-sm leading-relaxed text-muted-foreground">{f.notes}</p>}
          <details className="group text-sm">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
              <History className="size-3.5" aria-hidden="true" /> Previous appointment
            </summary>
            <div className="mt-2 flex flex-col gap-1 rounded-lg bg-muted p-3 text-xs leading-relaxed text-muted-foreground">
              <p>
                <span className="font-medium text-foreground">{f.previous_date ? formatDate(f.previous_date) : '—'}</span> · {f.specialization}
              </p>
              <p>Reason: {f.previous_reason}</p>
              {f.previous_notes && <p>Doctor’s notes: {f.previous_notes}</p>}
            </div>
          </details>
        </div>
      </div>
      {f.status === 'upcoming' && (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <Button variant="outline" size="sm" className="h-8" onClick={() => setReschedule(true)} disabled={pending}>
            <Repeat aria-hidden="true" /> Reschedule
          </Button>
          {role !== 'patient' && (
            <Button variant="outline" size="sm" className="h-8" onClick={() => setStatus('completed')} disabled={pending}>
              <CheckCheck aria-hidden="true" /> Completed
            </Button>
          )}
          <Button variant="destructive" size="sm" className="h-8" onClick={() => setStatus('cancelled')} disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <X aria-hidden="true" />} Cancel
          </Button>
          <FollowUpScheduleDialog
            open={reschedule}
            onOpenChange={setReschedule}
            doctorId={f.doctor_id}
            mode={{ kind: 'reschedule', followUpId: f.id, currentDate: f.follow_up_date, currentTime: f.follow_up_time.slice(0, 5) }}
          />
        </div>
      )}
    </li>
  )
}

export function FollowUpList({ items, role, emptyText }: { items: FollowUpDetail[]; role: Role; emptyText: string }) {
  if (!items.length) return <EmptyState icon={Repeat} title="No follow-ups" description={emptyText} />
  return (
    <ul className="flex flex-col divide-y">
      {items.map((f) => (
        <FollowUpItem key={f.id} f={f} role={role} />
      ))}
    </ul>
  )
}
