'use client'

import { useState, useTransition } from 'react'
import useSWR from 'swr'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getDoctorSlotsForDate, rescheduleFollowUp, scheduleFollowUp } from '@/lib/actions/follow-ups'
import { addDaysISO, formatTime, todayISO } from '@/lib/format'
import { cn } from '@/lib/utils'

type Mode = { kind: 'schedule'; appointmentId: string } | { kind: 'reschedule'; followUpId: string; currentDate: string; currentTime: string }

export function FollowUpScheduleDialog({
  open,
  onOpenChange,
  mode,
  doctorId,
  patientName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: Mode
  doctorId: string
  patientName?: string
}) {
  const [pending, startTransition] = useTransition()
  const [date, setDate] = useState(mode.kind === 'reschedule' ? mode.currentDate : addDaysISO(todayISO(), 14))
  const [time, setTime] = useState(mode.kind === 'reschedule' ? mode.currentTime : '')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  const { data: slots, isLoading } = useSWR(open && date ? ['doctor-slots', doctorId, date] : null, () => getDoctorSlotsForDate(doctorId, date))

  function submit() {
    setError(null)
    if (!date || !time) return setError('Choose a date and an available time.')
    startTransition(async () => {
      const res =
        mode.kind === 'schedule'
          ? await scheduleFollowUp({ appointmentId: mode.appointmentId, date, time, notes })
          : await rescheduleFollowUp(mode.followUpId, date, time)
      if (res.ok) {
        toast.success(res.message)
        onOpenChange(false)
      } else setError(res.error)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{mode.kind === 'schedule' ? 'Schedule follow-up' : 'Reschedule follow-up'}</DialogTitle>
          <DialogDescription>
            {mode.kind === 'schedule'
              ? `Pick the next visit for ${patientName}. They’ll get a notification now and a reminder 2 days before.`
              : 'Choose a new date and time within the doctor’s consultation hours.'}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="fu-date">Follow-up date</Label>
            <Input
              id="fu-date"
              type="date"
              min={addDaysISO(todayISO(), 1)}
              max={addDaysISO(todayISO(), 180)}
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                setTime('')
              }}
              className="h-10"
            />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium text-foreground">Time</legend>
            {isLoading ? (
              <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Loading slots" />
            ) : slots?.length ? (
              <div className="grid grid-cols-4 gap-2">
                {slots.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={time.slice(0, 5) === s.slice(0, 5)}
                    onClick={() => setTime(s.slice(0, 5))}
                    className={cn(
                      'rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors',
                      time.slice(0, 5) === s.slice(0, 5) ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-foreground hover:border-primary',
                    )}
                  >
                    {formatTime(s)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">The doctor does not consult on this day. Pick another date.</p>
            )}
          </fieldset>
          {mode.kind === 'schedule' && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="fu-notes">Instructions for the patient (optional)</Label>
              <Textarea id="fu-notes" rows={3} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Bring blood test reports" />
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            {mode.kind === 'schedule' ? 'Schedule follow-up' : 'Save new time'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
