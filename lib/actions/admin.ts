'use server'

import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import { UUID_RE } from '@/lib/format'
import type { ActionResult } from '@/lib/types'

export type DoctorInput = {
  full_name: string
  email?: string
  phone: string
  specialization: string
  qualification: string
  experience_years: number
  consultation_fee: number
  room: string
  bio: string
}

function validate(d: DoctorInput, requireEmail: boolean) {
  if (d.full_name.trim().length < 3) return 'Enter the doctor’s full name.'
  if (requireEmail && !/^\S+@\S+\.\S+$/.test(d.email ?? '')) return 'Enter a valid email.'
  if (d.phone && !/^\+?[\d\s-]{10,15}$/.test(d.phone.trim())) return 'Enter a valid phone number.'
  if (d.specialization.trim().length < 3) return 'Enter a specialization.'
  if (d.qualification.trim().length < 2) return 'Enter a qualification.'
  if (!Number.isInteger(d.experience_years) || d.experience_years < 0 || d.experience_years > 60) return 'Experience must be 0–60 years.'
  if (!Number.isInteger(d.consultation_fee) || d.consultation_fee < 0 || d.consultation_fee > 100000) return 'Enter a valid consultation fee.'
  return null
}

async function requireAdmin() {
  const session = await getSession()
  return session?.profile.role === 'admin' ? session : null
}

export async function createDoctor(input: DoctorInput & { password: string }): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: 'Admins only.' }
  const invalid = validate(input, true)
  if (invalid) return { ok: false, error: invalid }
  if (input.password.length < 8) return { ok: false, error: 'Temporary password must be at least 8 characters.' }

  const admin = createAdminClient()
  const name = input.full_name.trim().startsWith('Dr') ? input.full_name.trim() : `Dr. ${input.full_name.trim()}`
  const { data, error } = await admin.auth.admin.createUser({
    email: input.email!.trim().toLowerCase(),
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: name, phone: input.phone.trim() },
  })
  if (error || !data.user) {
    return { ok: false, error: error?.message.toLowerCase().includes('already') ? 'A user with this email already exists.' : 'Could not create the doctor account.' }
  }
  const id = data.user.id
  await admin.from('users').update({ role: 'doctor', full_name: name, phone: input.phone.trim() || null }).eq('id', id)
  await admin.from('patients').delete().eq('id', id)
  const { error: docErr } = await admin.from('doctors').insert({
    id,
    specialization: input.specialization.trim(),
    qualification: input.qualification.trim(),
    experience_years: input.experience_years,
    consultation_fee: input.consultation_fee,
    room: input.room.trim() || null,
    bio: input.bio.trim() || null,
  })
  if (docErr) {
    await admin.auth.admin.deleteUser(id)
    return { ok: false, error: 'Could not create the doctor profile.' }
  }
  await admin.from('doctor_availability').insert(
    [1, 2, 3, 4, 5].map((day) => ({ doctor_id: id, day_of_week: day, start_time: '10:00', end_time: '14:00', slot_minutes: 30 })),
  )
  revalidatePath('/', 'layout')
  return { ok: true, message: `${name} added with a default Mon–Fri schedule.` }
}

export async function updateDoctor(id: string, input: DoctorInput): Promise<ActionResult> {
  const session = await requireAdmin()
  if (!session || !UUID_RE.test(id)) return { ok: false, error: 'Admins only.' }
  const invalid = validate(input, false)
  if (invalid) return { ok: false, error: invalid }
  const { supabase } = session
  const u = await supabase.from('users').update({ full_name: input.full_name.trim(), phone: input.phone.trim() || null }).eq('id', id)
  const d = await supabase
    .from('doctors')
    .update({
      specialization: input.specialization.trim(),
      qualification: input.qualification.trim(),
      experience_years: input.experience_years,
      consultation_fee: input.consultation_fee,
      room: input.room.trim() || null,
      bio: input.bio.trim() || null,
    })
    .eq('id', id)
  if (u.error || d.error) return { ok: false, error: 'Could not update the doctor.' }
  revalidatePath('/', 'layout')
  return { ok: true, message: 'Doctor profile updated.' }
}

export async function setDoctorAvailable(id: string, isAvailable: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  if (!session || !UUID_RE.test(id)) return { ok: false, error: 'Admins only.' }
  const { error } = await session.supabase.from('doctors').update({ is_available: isAvailable }).eq('id', id)
  if (error) return { ok: false, error: 'Could not update availability.' }
  revalidatePath('/', 'layout')
  return { ok: true, message: isAvailable ? 'Doctor is now accepting appointments.' : 'Doctor marked unavailable.' }
}
