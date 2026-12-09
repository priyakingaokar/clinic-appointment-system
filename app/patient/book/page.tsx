import type { Metadata } from 'next'
import { requireRole } from '@/lib/auth'
import { PageHeader } from '@/components/dashboard/page-header'
import { BookingWizard } from '@/components/booking/booking-wizard'
import type { DoctorWithUser } from '@/lib/types'

export const metadata: Metadata = { title: 'Book appointment' }

export default async function BookPage({ searchParams }: { searchParams: Promise<{ doctor?: string }> }) {
  const { supabase } = await requireRole('patient')
  const { doctor } = await searchParams
  const { data } = await supabase.from('doctors').select('*, users(full_name, email, phone), doctor_availability(*)').eq('is_available', true).order('specialization')
  const doctors = (data ?? []) as DoctorWithUser[]
  return (
    <>
      <PageHeader title="Book an appointment" description="Choose a specialization and doctor, then pick any open slot. Booked slots are hidden automatically." />
      <BookingWizard doctors={doctors} initialDoctorId={doctors.some((d) => d.id === doctor) ? doctor : undefined} />
    </>
  )
}
