import type { Metadata } from 'next'
import { requireRole } from '@/lib/auth'
import { PageHeader, Panel } from '@/components/dashboard/page-header'
import { FollowUpList } from '@/components/follow-ups/follow-up-list'
import type { FollowUpDetail } from '@/lib/types'

export const metadata: Metadata = { title: 'Follow-ups' }

export default async function PatientFollowUps() {
  const { supabase, profile } = await requireRole('patient')
  const { data } = await supabase.from('follow_up_details').select('*').eq('patient_id', profile.id).order('follow_up_date', { ascending: false })
  const all = (data ?? []) as FollowUpDetail[]
  const upcoming = all.filter((f) => f.status === 'upcoming').sort((a, b) => a.follow_up_date.localeCompare(b.follow_up_date))
  const past = all.filter((f) => f.status !== 'upcoming')

  return (
    <>
      <PageHeader title="Follow-up appointments" description="Next visits scheduled by your doctors. You’ll get a reminder 2 days before each one." />
      <Panel title="Upcoming" description={upcoming[0] ? 'Reschedule if the date no longer works for you.' : undefined}>
        <FollowUpList items={upcoming} role="patient" emptyText="Your doctor will schedule a follow-up after a consultation if one is needed." />
      </Panel>
      <Panel title="Past & cancelled">
        <FollowUpList items={past} role="patient" emptyText="Completed and cancelled follow-ups will appear here." />
      </Panel>
    </>
  )
}
