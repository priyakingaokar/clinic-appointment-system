'use server'

import { revalidatePath } from 'next/cache'
import { getSession } from '@/lib/auth'
import { addDaysISO, buildSlots, dayOfWeek, todayISO, ISO_DATE, TIME_RE, UUID_RE } from '@/lib/format'
import type { ActionResult, Availability, FollowUpStatus } from '@/lib/types'

function revalidateAll() {
  revalidatePath('/admin', 'layout')
  revalidatePath('/doctor', 'layout')
  revalidatePath('/patient', 'layout')
}

type Supa = NonNullable<Awaited<ReturnType<typeof getSession>>>['supabase']

async function validateFollowUpSlot(supabase: Supa, doctorId: string, date: string, time: string) {
  const today = todayISO()
  if (!ISO_DATE.test(date) || !TIME_RE.test(time)) return 'Enter a valid date and time.'
  if (date <= today) return 'Follow-up must be scheduled for a future date.'
  if (date > addDaysISO(today, 180)) return 'Follow-up must be within the next 6 months.'
  const { data: avail } = await supabase
    .from('doctor_availability')
    .select('start_time, end_time, slot_minutes')
    .eq('doctor_id', doctorId)
    .eq('day_of_week', dayOfWeek(date))
    .maybeSingle<Pick<Availability, 'start_time' | 'end_time' | 'slot_minutes'>>()
  if (!avail) return 'The doctor does not consult on that day.'
  const normalized = time.length === 5 ? `${time}:00` : time
  if (!buildSlots(avail).includes(normalized)) return 'Choose a time within the doctor’s consultation hours.'
  return null
}

export async function getDoctorSlotsForDate(doctorId: string, date: string): Promise<string[]> {
  if (!UUID_RE.test(doctorId) || !ISO_DATE.test(date)) return []
  const session = await getSession()
  if (!session) return []
  const { data } = await session.supabase
    .from('doctor_availability')
    .select('start_time, end_time, slot_minutes')
    .eq('doctor_id', doctorId)
    .eq('day_of_week', dayOfWeek(date))
    .maybeSingle<Pick<Availability, 'start_time' | 'end_time' | 'slot_minutes'>>()
  return data ? buildSlots(data) : []
}

export async function scheduleFollowUp(input: { appointmentId: string; date: string; time: string; notes: string }): Promise<ActionResult> {
  const session = await getSession()
  if (!session || session.profile.role !== 'doctor') return { ok: false, error: 'Only doctors can schedule follow-ups.' }
  if (!UUID_RE.test(input.appointmentId)) return { ok: false, error: 'Invalid appointment.' }
  const { supabase, user } = session
  const { data: appt } = await supabase
    .from('appointments')
    .select('id, patient_id, doctor_id, status')
    .eq('id', input.appointmentId)
    .eq('doctor_id', user.id)
    .maybeSingle()
  if (!appt) return { ok: false, error: 'Appointment not found.' }
  if (appt.status !== 'completed') return { ok: false, error: 'Mark the consultation as completed before scheduling a follow-up.' }

  const invalid = await validateFollowUpSlot(supabase, user.id, input.date, input.time)
  if (invalid) return { ok: false, error: invalid }

  const { data: existing } = await supabase.from('follow_ups').select('id').eq('appointment_id', appt.id).eq('status', 'upcoming').limit(1)
  if (existing?.length) return { ok: false, error: 'An upcoming follow-up already exists for this consultation. Reschedule it instead.' }

  const { error } = await supabase.from('follow_ups').insert({
    appointment_id: appt.id,
    patient_id: appt.patient_id,
    doctor_id: user.id,
    follow_up_date: input.date,
    follow_up_time: input.time,
    notes: input.notes.trim().slice(0, 1000) || null,
  })
  if (error) return { ok: false, error: 'Could not schedule the follow-up.' }
  revalidateAll()
  return { ok: true, message: 'Follow-up scheduled. The patient has been notified.' }
}

export async function rescheduleFollowUp(id: string, date: string, time: string): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return { ok: false, error: 'Not signed in.' }
  if (!UUID_RE.test(id)) return { ok: false, error: 'Invalid follow-up.' }
  const { supabase } = session
  const { data: fu } = await supabase.from('follow_ups').select('doctor_id, status').eq('id', id).maybeSingle()
  if (!fu) return { ok: false, error: 'Follow-up not found.' }
  if (fu.status !== 'upcoming') return { ok: false, error: 'Only upcoming follow-ups can be rescheduled.' }
  const invalid = await validateFollowUpSlot(supabase, fu.doctor_id, date, time)
  if (invalid) return { ok: false, error: invalid }
  const { error, count } = await supabase.from('follow_ups').update({ follow_up_date: date, follow_up_time: time }, { count: 'exact' }).eq('id', id)
  if (error || !count) return { ok: false, error: 'Could not reschedule the follow-up.' }
  revalidateAll()
  return { ok: true, message: 'Follow-up rescheduled.' }
}

export async function updateFollowUpStatus(id: string, status: FollowUpStatus): Promise<ActionResult> {
  const session = await getSession()
  if (!session) return { ok: false, error: 'Not signed in.' }
  if (!UUID_RE.test(id) || !['upcoming', 'completed', 'cancelled'].includes(status)) return { ok: false, error: 'Invalid request.' }
  if (session.profile.role === 'patient' && status !== 'cancelled') return { ok: false, error: 'Not allowed.' }
  const { error, count } = await session.supabase.from('follow_ups').update({ status }, { count: 'exact' }).eq('id', id).eq('status', 'upcoming')
  if (error || !count) return { ok: false, error: 'Could not update the follow-up.' }
  revalidateAll()
  return { ok: true, message: `Follow-up marked ${status}.` }
}
