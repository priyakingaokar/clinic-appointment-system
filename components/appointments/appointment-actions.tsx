'use client'

import { useState, useTransition } from 'react'
import useSWR from 'swr'
import { toast } from 'sonner'
import { CalendarPlus, Check, CheckCheck, Eye, Loader2, MoreHorizontal, NotebookPen, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { FollowUpScheduleDialog } from '@/components/follow-ups/follow-up-schedule-dialog'
import { getPatientRecord, saveDoctorNotes, updateAppointmentStatus } from '@/lib/actions/appointments'
import { formatDate, formatTime } from '@/lib/format'
import type { AppointmentDetail, AppointmentStatus, Role } from '@/lib/types'

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-foreground">{value || '—'}</dd>
    </div>
  )
}

export function AppointmentActions({ appointment: a, role }: { appointment: AppointmentDetail; role: Role }) {
  const [pending, startTransition] = useTransition()
  const [dialog, setDialog] = useState<'details' | 'notes' | 'followup' | 'cancel' | null>(null)
  const [notes, setNotes] = useState(a.doctor_notes ?? '')

  const { data: record, isLoading: recordLoading } = useSWR(dialog === 'details' && role !== 'patient' ? ['patient-record', a.patient_id] : null, () =>
    getPatientRecord(a.patient_id),
  )

  function changeStatus(status: AppointmentStatus) {
    startTransition(async () => {
      const res = await updateAppointmentStatus(a.id, status)
      if (res.ok) toast.success(res.message)
      else toast.error(res.error)
      setDialog(null)
    })
  }

  const can = {
    confirm: role !== 'patient' && a.status === 'pending',
    complete: role !== 'patient' && a.status === 'confirmed',
    cancel: a.status === 'pending' || a.status === 'confirmed',
    reopen: role === 'admin' && a.status === 'cancelled',
    notes: role === 'doctor' && a.status !== 'cancelled',
    followup: role === 'doctor' && a.status === 'completed',
  }

  return (
    <>
      <div className="flex items-center justify-end gap-1">
        {can.confirm && role === 'doctor' && (
          <Button size="sm" variant="outline" className="hidden h-8 sm:inline-flex" onClick={() => changeStatus('confirmed')} disabled={pending}>
            <Check aria-hidden="true" /> Accept
          </Button>
        )}
        {can.complete && role === 'doctor' && (
          <Button size="sm" variant="outline" className="hidden h-8 sm:inline-flex" onClick={() => changeStatus('completed')} disabled={pending}>
            <CheckCheck aria-hidden="true" /> Complete
          </Button>
        )}
        {can.followup && (
          <Button size="sm" variant="outline" className="hidden h-8 sm:inline-flex" onClick={() => setDialog('followup')}>
            <CalendarPlus aria-hidden="true" /> Follow-up
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for appointment on ${formatDate(a.appointment_date)}`} disabled={pending} />}>
            {pending ? <Loader2 className="animate-spin" /> : <MoreHorizontal />}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={() => setDialog('details')}>
              <Eye /> View details
            </DropdownMenuItem>
            {can.confirm && (
              <DropdownMenuItem onClick={() => changeStatus('confirmed')}>
                <Check /> {role === 'doctor' ? 'Accept appointment' : 'Confirm'}
              </DropdownMenuItem>
            )}
            {can.complete && (
              <DropdownMenuItem onClick={() => changeStatus('completed')}>
                <CheckCheck /> Mark as completed
              </DropdownMenuItem>
            )}
            {can.notes && (
              <DropdownMenuItem onClick={() => setDialog('notes')}>
                <NotebookPen /> Consultation notes
              </DropdownMenuItem>
            )}
            {can.followup && (
              <DropdownMenuItem onClick={() => setDialog('followup')}>
                <CalendarPlus /> Schedule follow-up
              </DropdownMenuItem>
            )}
            {can.reopen && (
              <DropdownMenuItem onClick={() => changeStatus('pending')}>
                <RotateCcw /> Reopen as pending
              </DropdownMenuItem>
            )}
            {can.cancel && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => setDialog('cancel')}>
                  <X /> {role === 'doctor' && a.status === 'pending' ? 'Reject appointment' : 'Cancel appointment'}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={dialog === 'details'} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Appointment details</DialogTitle>
            <DialogDescription>
              {formatDate(a.appointment_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {formatTime(a.time_slot)}
            </DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-2 gap-4">
            <Detail label="Status" value={<StatusBadge status={a.status} />} />
            <Detail label="Room" value={a.room} />
            <Detail label="Doctor" value={a.doctor_name} />
            <Detail label="Specialization" value={a.specialization} />
            {role !== 'patient' && <Detail label="Patient" value={a.patient_name} />}
            {role !== 'patient' && <Detail label="Contact" value={a.patient_phone ?? a.patient_email} />}
            <Detail label="Consultation fee" value={a.consultation_fee != null ? `₹${a.consultation_fee}` : null} />
            <Detail label="Visit type" value={a.is_follow_up ? 'Follow-up' : 'New consultation'} />
            <div className="col-span-2">
              <Detail label="Reason for visit" value={a.reason} />
            </div>
            {a.doctor_notes && (
              <div className="col-span-2">
                <Detail label="Doctor’s notes" value={<span className="font-normal whitespace-pre-wrap">{a.doctor_notes}</span>} />
              </div>
            )}
          </dl>
          {role !== 'patient' && (
            <div className="flex flex-col gap-3 rounded-xl bg-muted p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Patient medical record</p>
              {recordLoading ? (
                <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Loading record" />
              ) : record ? (
                <dl className="grid grid-cols-3 gap-3">
                  <Detail label="Date of birth" value={record.date_of_birth ? formatDate(record.date_of_birth) : null} />
                  <Detail label="Gender" value={record.gender} />
                  <Detail label="Blood group" value={record.blood_group} />
                  <div className="col-span-3">
                    <Detail label="Medical notes" value={<span className="font-normal">{record.medical_notes}</span>} />
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground">Record unavailable.</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'notes'} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Consultation notes</DialogTitle>
            <DialogDescription>Visible to the patient and clinic administrators.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`notes-${a.id}`}>Notes for {a.patient_name}</Label>
            <Textarea id={`notes-${a.id}`} rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} placeholder="Diagnosis, prescription, advice…" />
          </div>
          <DialogFooter>
            <Button
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const res = await saveDoctorNotes(a.id, notes)
                  if (res.ok) {
                    toast.success(res.message)
                    setDialog(null)
                  } else toast.error(res.error)
                })
              }
            >
              {pending && <Loader2 className="animate-spin" aria-hidden="true" />} Save notes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === 'cancel'} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{role === 'doctor' && a.status === 'pending' ? 'Reject this appointment?' : 'Cancel this appointment?'}</DialogTitle>
            <DialogDescription>
              {formatDate(a.appointment_date)} at {formatTime(a.time_slot)} with {role === 'patient' ? a.doctor_name : a.patient_name}. Both parties will be notified and the slot will be released.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>
              Keep appointment
            </Button>
            <Button variant="destructive" disabled={pending} onClick={() => changeStatus('cancelled')}>
              {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
              {role === 'doctor' && a.status === 'pending' ? 'Reject' : 'Cancel appointment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {can.followup && (
        <FollowUpScheduleDialog
          open={dialog === 'followup'}
          onOpenChange={(o) => setDialog(o ? 'followup' : null)}
          mode={{ kind: 'schedule', appointmentId: a.id }}
          doctorId={a.doctor_id}
          patientName={a.patient_name ?? 'patient'}
        />
      )}
    </>
  )
}
