import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarPlus } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { PageHeader, Panel } from '@/components/dashboard/page-header'
import { FilterBar } from '@/components/dashboard/filter-bar'
import { Pagination, pageRange, parsePage } from '@/components/dashboard/pagination'
import { AppointmentsTable } from '@/components/appointments/appointments-table'
import { todayISO } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { AppointmentDetail } from '@/lib/types'

export const metadata: Metadata = { title: 'My appointments' }

type SP = Record<string, string | string[] | undefined>
const str = (v: string | string[] | undefined) => (typeof v === 'string' ? v : '')

export default async function PatientAppointments({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams
  const { supabase, profile } = await requireRole('patient')
  const tab = str(sp.tab) === 'history' ? 'history' : 'upcoming'
  const page = parsePage(sp.page)
  const [from, to] = pageRange(page)
  const today = todayISO()
  const q = str(sp.q).replace(/[%,()]/g, '').slice(0, 80)
  const status = str(sp.status)

  let query = supabase.from('appointment_details').select('*', { count: 'exact' }).eq('patient_id', profile.id)
  if (tab === 'upcoming') query = query.gte('appointment_date', today).in('status', ['pending', 'confirmed']).order('appointment_date').order('time_slot')
  else query = query.or(`appointment_date.lt.${today},status.in.(completed,cancelled)`).order('appointment_date', { ascending: false })
  if (q) query = query.or(`doctor_name.ilike.%${q}%,specialization.ilike.%${q}%,reason.ilike.%${q}%`)
  if (['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) query = query.eq('status', status)
  const { data, count } = await query.range(from, to)

  const tabLink = (value: string, label: string) => (
    <Link
      href={value === 'upcoming' ? '/patient/appointments' : `/patient/appointments?tab=${value}`}
      aria-current={tab === value ? 'page' : undefined}
      className={cn(
        'rounded-lg px-3 py-1.5 text-sm font-medium',
        tab === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted',
      )}
    >
      {label}
    </Link>
  )

  return (
    <>
      <PageHeader title="My appointments" description="Track the status of every visit and cancel if your plans change.">
        <Button render={<Link href="/patient/book" />} nativeButton={false} className="h-9 px-4">
          <CalendarPlus aria-hidden="true" /> Book new
        </Button>
      </PageHeader>
      <Panel
        title={tab === 'upcoming' ? 'Upcoming' : 'Previous appointments'}
        action={
          <nav aria-label="Appointment period" className="flex gap-1">
            {tabLink('upcoming', 'Upcoming')}
            {tabLink('history', 'History')}
          </nav>
        }
      >
        <FilterBar
          searchPlaceholder="Search doctor, specialization or reason"
          selects={[
            {
              key: 'status',
              label: 'Statuses',
              options:
                tab === 'upcoming'
                  ? [
                      { value: 'pending', label: 'Pending' },
                      { value: 'confirmed', label: 'Confirmed' },
                    ]
                  : [
                      { value: 'pending', label: 'Pending' },
                      { value: 'confirmed', label: 'Confirmed' },
                      { value: 'completed', label: 'Completed' },
                      { value: 'cancelled', label: 'Cancelled' },
                    ],
            },
          ]}
        />
        <AppointmentsTable rows={(data ?? []) as AppointmentDetail[]} role="patient" />
        <Pagination basePath="/patient/appointments" params={sp} page={page} total={count ?? 0} />
      </Panel>
    </>
  )
}
