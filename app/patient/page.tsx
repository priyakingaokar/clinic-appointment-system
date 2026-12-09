import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarCheck, CalendarClock, CalendarPlus, History, MapPin, Repeat } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { EmptyState, Panel, StatCard } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DoctorAvatar } from '@/components/doctors/doctor-card'
import { AppointmentsTable } from '@/components/appointments/appointments-table'
import { NotificationList } from '@/components/notifications/notification-list'
import { formatDate, formatTime, todayISO } from '@/lib/format'
import type { AppointmentDetail, FollowUpDetail, Notification } from '@/lib/types'

export const metadata: Metadata = { title: 'Patient dashboard' }

export default async function PatientHome() {
  const { supabase, profile } = await requireRole('patient')
  const today = todayISO()
  const [upcoming, history, followUps, notifications, completedCount] = await Promise.all([
    supabase.from('appointment_details').select('*').eq('patient_id', profile.id).gte('appointment_date', today).in('status', ['pending', 'confirmed']).order('appointment_date').order('time_slot').limit(5),
    supabase.from('appointment_details').select('*').eq('patient_id', profile.id).or(`appointment_date.lt.${today},status.in.(completed,cancelled)`).order('appointment_date', { ascending: false }).limit(5),
    supabase.from('follow_up_details').select('*').eq('patient_id', profile.id).eq('status', 'upcoming').order('follow_up_date').limit(3),
    supabase.from('notifications').select('id, title, message, type, is_read, created_at').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(4),
    supabase.from('appointments').select('id', { count: 'exact', head: true }).eq('patient_id', profile.id).eq('status', 'completed'),
  ])
  const up = (upcoming.data ?? []) as AppointmentDetail[]
  const fus = (followUps.data ?? []) as FollowUpDetail[]
  const next = up[0]
  const firstName = profile.full_name.split(' ')[0] || 'there'

  return (
    <>
      <section className="flex flex-col gap-6 rounded-3xl bg-primary p-6 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-primary-foreground/80">{formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="text-2xl font-bold text-balance md:text-3xl">Welcome back, {firstName}</h1>
          <p className="max-w-lg text-sm leading-relaxed text-primary-foreground/85">
            {next
              ? `Your next visit is with ${next.doctor_name} on ${formatDate(next.appointment_date)} at ${formatTime(next.time_slot)}.`
              : 'You have no upcoming appointments. Book a consultation with one of our specialists.'}
          </p>
        </div>
        <Button render={<Link href="/patient/book" />} nativeButton={false} variant="secondary" className="h-11 px-5 text-base">
          <CalendarPlus aria-hidden="true" /> Book New Appointment
        </Button>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming appointments" value={up.length} icon={CalendarClock} />
        <StatCard label="Upcoming follow-ups" value={fus.length} icon={Repeat} tone="blue" />
        <StatCard label="Completed visits" value={completedCount.count ?? 0} icon={CalendarCheck} tone="success" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          title="Upcoming appointments"
          description="Pending appointments await doctor confirmation."
          className="xl:col-span-2"
          action={
            <Button variant="ghost" size="sm" render={<Link href="/patient/appointments" />} nativeButton={false}>
              View all
            </Button>
          }
        >
          {up.length ? (
            <ul className="flex flex-col divide-y">
              {up.map((a) => (
                <li key={a.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
                  <DoctorAvatar src={a.doctor_image} name={a.doctor_name ?? ''} className="size-12" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="font-semibold text-foreground">{a.doctor_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {a.specialization}
                      {a.room && (
                        <>
                          {' '}
                          · <MapPin className="inline size-3.5" aria-hidden="true" /> {a.room}
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-1">
                    <p className="text-sm font-medium text-foreground">
                      {formatDate(a.appointment_date, { weekday: 'short', day: 'numeric', month: 'short' })} · {formatTime(a.time_slot)}
                    </p>
                    <StatusBadge status={a.status} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={CalendarClock} title="No upcoming appointments" description="When you book a visit it will show up here.">
              <Button render={<Link href="/patient/book" />} nativeButton={false}>
                Book appointment
              </Button>
            </EmptyState>
          )}
        </Panel>

        <Panel
          title="Next follow-up"
          action={
            <Button variant="ghost" size="sm" render={<Link href="/patient/follow-ups" />} nativeButton={false}>
              Manage
            </Button>
          }
        >
          {fus.length ? (
            <ul className="flex flex-col divide-y">
              {fus.map((f) => (
                <li key={f.id} className="flex flex-col gap-1 p-5">
                  <p className="text-sm font-semibold text-foreground">{f.doctor_name}</p>
                  <p className="text-sm text-primary">
                    {formatDate(f.follow_up_date, { weekday: 'short', day: 'numeric', month: 'short' })} · {formatTime(f.follow_up_time)}
                  </p>
                  {f.notes && <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{f.notes}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Repeat} title="No follow-ups scheduled" description="Your doctor will schedule one after a consultation if needed." />
          )}
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          title="Appointment history"
          className="xl:col-span-2"
          action={
            <Button variant="ghost" size="sm" render={<Link href="/patient/appointments?tab=history" />} nativeButton={false}>
              <History aria-hidden="true" /> Full history
            </Button>
          }
        >
          <AppointmentsTable rows={(history.data ?? []) as AppointmentDetail[]} role="patient" emptyText="Your past visits will appear here." />
        </Panel>
        <Panel
          title="Notifications"
          action={
            <Button variant="ghost" size="sm" render={<Link href="/patient/notifications" />} nativeButton={false}>
              View all
            </Button>
          }
        >
          <NotificationList items={(notifications.data ?? []) as Notification[]} compact />
        </Panel>
      </div>
    </>
  )
}
