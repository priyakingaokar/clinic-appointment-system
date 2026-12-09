'use server'

import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/auth'
import { buildSlots, currentTimeHHMM, dayOfWeek, addDaysISO, todayISO, ISO_DATE, TIME_RE, UUID_RE } from '@/lib/format'
import type { ActionResult, AppointmentStatus, Availability, Role } from '@/lib/types'

function revalidateAll() {
  revalidatePath('/admin', 'layout')
  revalidatePath('/doctor', 'layout')
  revalidatePath('/patient', 'layout')
}

export async function getBookedSlots(doctorId: string, date: string): Promise<string[]> {
  if (!UUID_RE.test(doctorId) || !ISO_DATE.test(date)) return []
  const session = await getSession()
  if (!session) return []
  const { data } = await session.supabase.rpc('get_booked_slots', { p_doctor: doctorId, p_date: date })
  return ((data as string[] | null) ?? []).map((t) => (t.length === 5 ? `${t}:00` : t))
}

async function slotIsValid(
  supabase: Awaited<ReturnType<typeof getSession>> extends infer S ? NonNullable<S>['supabase'] : never,
  doctorId: string,
  date: string,
  time: string,
) {
  const today = todayISO()
  if (date < today || date > addDaysISO(today, 60)) return 'Choose a date within the next 60 days.'
  const { data: avail } = await supabase
    .from('doctor_availability')
    .select('start_time, end_time, slot_minutes')
    .eq('doctor_id', doctorId)
    .eq('day_of_week', dayOfWeek(date))
    .maybeSingle<Pick<Availability, 'start_time' | 'end_time' | 'slot_minutes'>>()
  if (!avail) return 'The doctor is not available on this day.'
  const normalized = time.length === 5 ? `${time}:00` : time
  if (!buildSlots(avail).includes(normalized)) return 'This time is outside the doctor’s consultation hours.'
  if (date === today && normalized.slice(0, 5) <= currentTimeHHMM()) return 'This time slot has already passed.'
  return null
}

export async function bookAppointment(input: { doctorId: string; date: string; time: string; reason: string }): Promise<ActionResult & { id?: string }> {
  const session = await getSession()
  if (!session || session.profile.role !== 'patient') return { ok: false, error: 'Please sign in as a patient to book.' }
  const reason = input.reason?.trim() ?? ''
  if (!UUID_RE.test(input.doctorId) || !ISO_DATE.test(input.date) || !TIME_RE.test(input.time)) return { ok: false, error: 'Invalid booking details.' }
  if (reason.length < 3 || reason.length > 500) return { ok: false, error: 'Reason must be between 3 and 500 characters.' }

  const { supabase, user } = session
  const invalid = await slotIsValid(supabase, input.doctorId, input.date, input.time)
  if (invalid) return { ok: false, error: invalid }

  const { data: clash } = await supabase
    .from('appointments')
    .select('id')
    .eq('patient_id', user.id)
    .eq('appointment_date', input.date)
    .eq('time_slot', input.time)
    .neq('status', 'cancelled')
    .limit(1)
  if (clash?.length) return { ok: false, error: 'You already have another appointment at this time.' }

  const { data, error } = await supabase
    .from('appointments')
    .insert({ patient_id: user.id, doctor_id: input.doctorId, appointment_date: input.date, time_slot: input.time, reason })
    .select('id')
    .single()
  if (error) {
    if (error.code === '23505') return { ok: false, error: 'Sorry, this slot was just booked by someone else. Please pick another time.' }
    return { ok: false, error: 'Could not book the appointment. Please try again.' }
  }
  revalidateAll()
  return { ok: true, id: data.id }
}

const TRANSITIONS: Record<Role, Partial<Record<AppointmentStatus, AppointmentStatus[]>>> = {
  patient: { pending: ['cancelled'], confirmed: ['cancelled'] },
  doctor: { pending: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'] },
  admin: { pending: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled', 'pending'], cancelled: ['pending'] },
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return { ok: false, error: 'Not signed in.' }
  if (!UUID_RE.test(id)) return { ok: false, error: 'Invalid appointment.' }
  const { supabase, profile } = session
  const { data: appt } = await supabase.from('appointments').select('status').eq('id', id).maybeSingle<{ status: AppointmentStatus }>()
  if (!appt) return { ok: false, error: 'Appointment not found.' }
  if (!TRANSITIONS[profile.role][appt.status]?.includes(status)) return { ok: false, error: `Cannot change a ${appt.status} appointment to ${status}.` }

  const { error, count } = await supabase.from('appointments').update({ status }, { count: 'exact' }).eq('id', id)
  if (error) {
    if (error.code === '23505') return { ok: false, error: 'That slot is now taken by another appointment.' }
    return { ok: false, error: 'Could not update the appointment.' }
  }
  if (!count) return { ok: false, error: 'You are not allowed to update this appointment.' }
  revalidateAll()
  return { ok: true, message: `Appointment ${status}.` }
}

export async function saveDoctorNotes(id: string, notes: string): Promise<ActionResult> {
  const session = await getSession()
  if (!session || !['doctor', 'admin'].includes(session.profile.role)) return { ok: false, error: 'Not allowed.' }
  if (!UUID_RE.test(id)) return { ok: false, error: 'Invalid appointment.' }
  const clean = notes.trim().slice(0, 2000)
  const { error, count } = await session.supabase.from('appointments').update({ doctor_notes: clean || null }, { count: 'exact' }).eq('id', id)
  if (error || !count) return { ok: false, error: 'Could not save notes.' }
  revalidateAll()
  return { ok: true, message: 'Consultation notes saved.' }
}

export async function getPatientRecord(patientId: string) {
  const session = await getSession()
  if (!session || session.profile.role === 'patient' || !UUID_RE.test(patientId)) return null
  const { data } = await session.supabase
    .from('patients')
    .select('date_of_birth, gender, blood_group, address, medical_notes')
    .eq('id', patientId)
    .maybeSingle()
  return data as { date_of_birth: string | null; gender: string | null; blood_group: string | null; address: string | null; medical_notes: string | null } | null
}
