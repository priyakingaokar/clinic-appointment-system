import type { Metadata } from 'next'
import { requireRole } from '@/lib/auth'
import { PageHeader } from '@/components/dashboard/page-header'
import { PatientProfileForm, type PatientProfileValues } from '@/components/patients/patient-profile-form'

export const metadata: Metadata = { title: 'Profile' }

export default async function ProfilePage() {
  const { supabase, profile } = await requireRole('patient')
  const { data } = await supabase.from('patients').select('date_of_birth, gender, blood_group, address, medical_notes').eq('id', profile.id).maybeSingle()
  const initial: PatientProfileValues = {
    full_name: profile.full_name,
    phone: profile.phone ?? '',
    date_of_birth: data?.date_of_birth ?? '',
    gender: data?.gender ?? '',
    blood_group: data?.blood_group ?? '',
    address: data?.address ?? '',
    medical_notes: data?.medical_notes ?? '',
  }
  return (
    <>
      <PageHeader title="My profile" description="Your medical information is only visible to you, your treating doctors, and clinic administrators." />
      <div className="max-w-3xl rounded-2xl border bg-card p-6 shadow-xs">
        <PatientProfileForm initial={initial} email={profile.email} />
      </div>
    </>
  )
}
