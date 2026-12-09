'use server'

import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/auth'
import { ISO_DATE, TIME_RE, UUID_RE } from '@/lib/format'
import type { ActionResult } from '@/lib/types'

/* Notifications */

export async function markNotificationRead(id: string): Promise<ActionResult> {
  const session = await getSession()
  if (!session || !UUID_RE.test(id)) return { ok: false, error: 'Not allowed.' }
  await session.supabase.from('notifications').update({ is_read: true }).eq('id', id).eq('user_id', session.user.id)
  revalidatePath(`/${session.profile.role}`, 'layout')
  return { ok: true }
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return { ok: false, error: 'Not allowed.' }
  await session.supabase.from('notifications').update({ is_read: true }).eq('user_id', session.user.id).eq('is_read', false)
  revalidatePath(`/${session.profile.role}`, 'layout')
  return { ok: true, message: 'All notifications marked as read.' }
}

export async function deleteNotification(id: string): Promise<ActionResult> {
  const session = await getSession()
  if (!session || !UUID_RE.test(id)) return { ok: false, error: 'Not allowed.' }
  await session.supabase.from('notifications').delete().eq('id', id).eq('user_id', session.user.id)
  revalidatePath(`/${session.profile.role}`, 'layout')
  return { ok: true, message: 'Notification removed.' }
}

/* Patient profile */

const GENDERS = ['Female', 'Male', 'Other', 'Prefer not to say']
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export async function updatePatientProfile(input: {
  patientId?: string
  full_name: string
  phone: string
  date_of_birth: string
  gender: string
  blood_group: string
  address: string
  medical_notes: string
}): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return { ok: false, error: 'Not signed in.' }
  const isAdmin = session.profile.role === 'admin'
  if (session.profile.role === 'doctor') return { ok: false, error: 'Not allowed.' }
  const targetId = isAdmin && input.patientId && UUID_RE.test(input.patientId) ? input.patientId : session.user.id
  if (!isAdmin && targetId !== session.user.id) return { ok: false, error: 'Not allowed.' }

  const name = input.full_name.trim()
  if (name.length < 3 || name.length > 80) return { ok: false, error: 'Enter a valid full name.' }
  if (input.phone && !/^\+?[\d\s-]{10,15}$/.test(input.phone.trim())) return { ok: false, error: 'Enter a valid phone number.' }
  if (input.date_of_birth && (!ISO_DATE.test(input.date_of_birth) || input.date_of_birth > new Date().toISOString().slice(0, 10)))
    return { ok: false, error: 'Enter a valid date of birth.' }
  if (input.gender && !GENDERS.includes(input.gender)) return { ok: false, error: 'Invalid gender.' }
  if (input.blood_group && !BLOOD.includes(input.blood_group)) return { ok: false, error: 'Invalid blood group.' }

  const { supabase } = session
  const u = await supabase.from('users').update({ full_name: name, phone: input.phone.trim() || null }).eq('id', targetId)
  const p = await supabase
    .from('patients')
    .update({
      date_of_birth: input.date_of_birth || null,
      gender: input.gender || null,
      blood_group: input.blood_group || null,
      address: input.address.trim().slice(0, 300) || null,
      medical_notes: input.medical_notes.trim().slice(0, 2000) || null,
    })
    .eq('id', targetId)
  if (u.error || p.error) return { ok: false, error: 'Could not save the profile.' }
  revalidatePath('/patient', 'layout')
  revalidatePath('/admin/patients')
  return { ok: true, message: 'Profile saved.' }
}

/* Doctor availability */

export type DaySchedule = { day: number; enabled: boolean; start: string; end: string; slot: number }

export async function saveAvailability(input: { doctorId?: string; days: DaySchedule[]; isAvailable: boolean }): Promise<ActionResult> {
  const session = await getSession()
  if (!session || session.profile.role === 'patient') return { ok: false, error: 'Not allowed.' }
  const isAdmin = session.profile.role === 'admin'
  const doctorId = isAdmin && input.doctorId && UUID_RE.test(input.doctorId) ? input.doctorId : session.user.id
  if (!isAdmin && doctorId !== session.user.id) return { ok: false, error: 'Not allowed.' }

  for (const d of input.days) {
    if (!Number.isInteger(d.day) || d.day < 0 || d.day > 6) return { ok: false, error: 'Invalid day.' }
    if (!d.enabled) continue
    if (!TIME_RE.test(d.start) || !TIME_RE.test(d.end) || d.end <= d.start) return { ok: false, error: 'End time must be after start time for every working day.' }
    if (![15, 20, 30, 45, 60].includes(d.slot)) return { ok: false, error: 'Invalid slot duration.' }
  }

  const { supabase } = session
  const disabled = input.days.filter((d) => !d.enabled).map((d) => d.day)
  if (disabled.length) await supabase.from('doctor_availability').delete().eq('doctor_id', doctorId).in('day_of_week', disabled)
  const rows = input.days
    .filter((d) => d.enabled)
    .map((d) => ({ doctor_id: doctorId, day_of_week: d.day, start_time: d.start, end_time: d.end, slot_minutes: d.slot }))
  if (rows.length) {
    const { error } = await supabase.from('doctor_availability').upsert(rows, { onConflict: 'doctor_id,day_of_week' })
    if (error) return { ok: false, error: 'Could not save the schedule.' }
  }
  const { error } = await supabase.from('doctors').update({ is_available: input.isAvailable }).eq('id', doctorId)
  if (error) return { ok: false, error: 'Could not update availability status.' }
  revalidatePath('/', 'layout')
  return { ok: true, message: 'Availability updated.' }
}
