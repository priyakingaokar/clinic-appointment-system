'use client'

import Link from 'next/link'
import { useMemo, useState, useTransition } from 'react'
import useSWR from 'swr'
import { CalendarCheck, CheckCircle2, Clock, Loader2, MapPin, Stethoscope } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DoctorAvatar } from '@/components/doctors/doctor-card'
import { bookAppointment, getBookedSlots } from '@/lib/actions/appointments'
import { addDaysISO, buildSlots, currentTimeHHMM, dayOfWeek, formatDate, formatTime, todayISO } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DoctorWithUser } from '@/lib/types'

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs">
      <h2 id={`step-${n}`} className="flex items-center gap-3 text-base font-semibold text-foreground">
        <span className={cn('flex size-7 items-center justify-center rounded-full text-xs font-bold', done ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground')}>
          {done ? <CheckCircle2 className="size-4" aria-hidden="true" /> : n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export function BookingWizard({ doctors, initialDoctorId }: { doctors: DoctorWithUser[]; initialDoctorId?: string }) {
  const initial = doctors.find((d) => d.id === initialDoctorId)
  const specializations = useMemo(() => [...new Set(doctors.map((d) => d.specialization))].sort(), [doctors])
  const [spec, setSpec] = useState<string>(initial?.specialization ?? '')
  const [doctorId, setDoctorId] = useState<string>(initial?.id ?? '')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<{ id: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const filtered = spec ? doctors.filter((d) => d.specialization === spec) : doctors
  const doctor = doctors.find((d) => d.id === doctorId)
  const today = todayISO()

  const dates = useMemo(() => {
    if (!doctor) return []
    const days = new Set(doctor.doctor_availability.map((a) => a.day_of_week))
    const out: string[] = []
    for (let i = 0; i < 30 && out.length < 14; i++) {
      const iso = addDaysISO(today, i)
      if (days.has(dayOfWeek(iso))) out.push(iso)
    }
    return out
  }, [doctor, today])

  const avail = doctor?.doctor_availability.find((a) => date && a.day_of_week === dayOfWeek(date))
  const allSlots = avail ? buildSlots(avail) : []
  const { data: booked, isLoading: slotsLoading, mutate } = useSWR(doctorId && date ? ['booked', doctorId, date] : null, () => getBookedSlots(doctorId, date))
  const now = currentTimeHHMM()
  const slotState = (s: string) => (booked?.includes(s) ? 'booked' : date === today && s.slice(0, 5) <= now ? 'past' : 'open')
  const openCount = allSlots.filter((s) => slotState(s) === 'open').length

  const reasonError = reason.trim().length > 0 && reason.trim().length < 10 ? 'Please describe your symptoms in at least 10 characters.' : null
  const ready = doctor && date && time && reason.trim().length >= 10

  function submit() {
    setError(null)
    if (!ready) return setError('Complete every step before confirming.')
    startTransition(async () => {
      const res = await bookAppointment({ doctorId, date, time, reason })
      if (res.ok && res.id) setConfirmed({ id: res.id })
      else if (!res.ok) {
        setError(res.error)
        setTime('')
        mutate()
      }
    })
  }

  if (confirmed && doctor) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 rounded-3xl border bg-card p-8 text-center shadow-sm">
        <span className="flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-foreground">Appointment requested</h2>
          <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
            Your slot is reserved. {doctor.users?.full_name} will confirm it shortly — you’ll get a notification as soon as they do.
          </p>
        </div>
        <dl className="grid w-full grid-cols-2 gap-4 rounded-2xl bg-muted p-5 text-left">
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Doctor</dt>
            <dd className="text-sm font-semibold text-foreground">{doctor.users?.full_name}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Specialization</dt>
            <dd className="text-sm font-semibold text-foreground">{doctor.specialization}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Date</dt>
            <dd className="text-sm font-semibold text-foreground">{formatDate(date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Time</dt>
            <dd className="text-sm font-semibold text-foreground">{formatTime(time)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Room</dt>
            <dd className="text-sm font-semibold text-foreground">{doctor.room ?? '—'}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-muted-foreground">Booking ref.</dt>
            <dd className="font-mono text-sm font-semibold text-foreground uppercase">{confirmed.id.slice(0, 8)}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap justify-center gap-3">
          <Button render={<Link href="/patient/appointments" />} nativeButton={false} className="h-10 px-5">
            View my appointments
          </Button>
          <Button
            variant="outline"
            className="h-10 px-5"
            onClick={() => {
              setConfirmed(null)
              setDate('')
              setTime('')
              setReason('')
            }}
          >
            Book another
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-6 lg:col-span-2">
        <Step n={1} title="Select specialization" done={!!spec}>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Specialization">
            {['', ...specializations].map((s) => (
              <button
                key={s || 'all'}
                type="button"
                role="radio"
                aria-checked={spec === s}
                onClick={() => {
                  setSpec(s)
                  if (s && doctor && doctor.specialization !== s) {
                    setDoctorId('')
                    setDate('')
                    setTime('')
                  }
                }}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
                  spec === s ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-foreground hover:border-primary',
                )}
              >
                {s || 'All specializations'}
              </button>
            ))}
          </div>
        </Step>

        <Step n={2} title="Select doctor" done={!!doctor}>
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Doctor">
            {filtered.map((d) => (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={doctorId === d.id}
                onClick={() => {
                  setDoctorId(d.id)
                  setSpec(d.specialization)
                  setDate('')
                  setTime('')
                }}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3 text-left transition-colors',
                  doctorId === d.id ? 'border-primary bg-accent ring-2 ring-primary/20' : 'bg-card hover:border-primary',
                )}
              >
                <DoctorAvatar src={d.image_url} name={d.users?.full_name ?? ''} className="size-12" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-foreground">{d.users?.full_name}</span>
                  <span className="truncate text-xs text-primary">{d.specialization}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {d.experience_years} yrs · ₹{d.consultation_fee}
                  </span>
                </span>
              </button>
            ))}
          </div>
          {!filtered.length && <p className="text-sm text-muted-foreground">No doctors are accepting appointments right now.</p>}
        </Step>

        <Step n={3} title="Select date & time slot" done={!!date && !!time}>
          {!doctor ? (
            <p className="text-sm text-muted-foreground">Choose a doctor to see their consultation days.</p>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex gap-2 overflow-x-auto pb-1" role="radiogroup" aria-label="Date">
                {dates.map((iso) => (
                  <button
                    key={iso}
                    type="button"
                    role="radio"
                    aria-checked={date === iso}
                    onClick={() => {
                      setDate(iso)
                      setTime('')
                    }}
                    className={cn(
                      'flex w-16 shrink-0 flex-col items-center gap-0.5 rounded-xl border py-2.5 transition-colors',
                      date === iso ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-foreground hover:border-primary',
                    )}
                  >
                    <span className="text-xs font-medium opacity-80">{formatDate(iso, { weekday: 'short' })}</span>
                    <span className="font-heading text-lg font-bold">{Number(iso.slice(8))}</span>
                    <span className="text-xs opacity-80">{formatDate(iso, { month: 'short' })}</span>
                  </button>
                ))}
              </div>

              {date && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">
                      {avail && `${formatTime(avail.start_time)} – ${formatTime(avail.end_time)} · ${avail.slot_minutes}-min slots`}
                    </p>
                    {!slotsLoading && <p className="text-xs text-muted-foreground">{openCount} open</p>}
                  </div>
                  {slotsLoading ? (
                    <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Loading slots" />
                  ) : (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6" role="radiogroup" aria-label="Time slot">
                      {allSlots.map((s) => {
                        const state = slotState(s)
                        return (
                          <button
                            key={s}
                            type="button"
                            role="radio"
                            aria-checked={time === s}
                            disabled={state !== 'open'}
                            onClick={() => setTime(s)}
                            className={cn(
                              'rounded-lg border px-2 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed',
                              time === s
                                ? 'border-primary bg-primary text-primary-foreground'
                                : state === 'open'
                                  ? 'bg-card text-foreground hover:border-primary'
                                  : 'bg-muted text-muted-foreground line-through',
                            )}
                          >
                            {formatTime(s)}
                            {state === 'booked' && <span className="sr-only"> (booked)</span>}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </Step>

        <Step n={4} title="Reason for visit" done={reason.trim().length >= 10}>
          <div className="flex flex-col gap-2">
            <Label htmlFor="reason">Describe your symptoms or the purpose of the visit</Label>
            <Textarea
              id="reason"
              rows={4}
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              aria-invalid={!!reasonError}
              aria-describedby="reason-hint"
              placeholder="e.g. Recurring knee pain while climbing stairs for the past 2 weeks"
            />
            <p id="reason-hint" className={cn('text-xs', reasonError ? 'text-destructive' : 'text-muted-foreground')}>
              {reasonError ?? `${reason.length}/500 characters`}
            </p>
          </div>
        </Step>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs">
          <h2 className="text-base font-semibold text-foreground">Booking summary</h2>
          {doctor ? (
            <div className="flex items-center gap-3">
              <DoctorAvatar src={doctor.image_url} name={doctor.users?.full_name ?? ''} className="size-12" />
              <div className="flex flex-col">
                <p className="text-sm font-semibold text-foreground">{doctor.users?.full_name}</p>
                <p className="text-xs text-muted-foreground">{doctor.qualification}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No doctor selected yet.</p>
          )}
          <ul className="flex flex-col gap-2.5 border-t pt-4 text-sm">
            <li className="flex items-center gap-2 text-muted-foreground">
              <Stethoscope className="size-4 text-primary" aria-hidden="true" />
              {doctor?.specialization ?? spec ?? '—'}
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <CalendarCheck className="size-4 text-primary" aria-hidden="true" />
              {date ? formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Pick a date'}
            </li>
            <li className="flex items-center gap-2 text-muted-foreground">
              <Clock className="size-4 text-primary" aria-hidden="true" />
              {time ? formatTime(time) : 'Pick a time slot'}
            </li>
            {doctor?.room && (
              <li className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                {doctor.room}
              </li>
            )}
          </ul>
          {doctor && (
            <div className="flex items-center justify-between border-t pt-4">
              <span className="text-sm text-muted-foreground">Consultation fee</span>
              <span className="font-heading text-lg font-bold text-foreground">₹{doctor.consultation_fee}</span>
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
          <Button className="h-11 text-base" disabled={!ready || pending} onClick={submit}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />} Confirm booking
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">Pay at the clinic reception. You can cancel anytime before the appointment.</p>
        </div>
      </aside>
    </div>
  )
}
