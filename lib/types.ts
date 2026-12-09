export type Role = 'admin' | 'doctor' | 'patient'
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'
export type FollowUpStatus = 'upcoming' | 'completed' | 'cancelled'

export interface Profile {
  id: string
  full_name: string
  email: string
  phone: string | null
  role: Role
  created_at: string
}

export interface Doctor {
  id: string
  specialization: string
  qualification: string
  experience_years: number
  consultation_fee: number
  bio: string | null
  image_url: string | null
  room: string | null
  is_available: boolean
}

export interface DoctorWithUser extends Doctor {
  users: { full_name: string; email: string; phone: string | null } | null
  doctor_availability: Availability[]
}

export interface Availability {
  id: string
  doctor_id: string
  day_of_week: number
  start_time: string
  end_time: string
  slot_minutes: number
}

export interface AppointmentDetail {
  id: string
  patient_id: string
  doctor_id: string
  appointment_date: string
  time_slot: string
  reason: string
  status: AppointmentStatus
  doctor_notes: string | null
  is_follow_up: boolean
  created_at: string
  patient_name: string | null
  patient_email: string | null
  patient_phone: string | null
  doctor_name: string | null
  specialization: string | null
  doctor_image: string | null
  room: string | null
  consultation_fee: number | null
}

export interface FollowUpDetail {
  id: string
  appointment_id: string
  patient_id: string
  doctor_id: string
  follow_up_date: string
  follow_up_time: string
  notes: string | null
  status: FollowUpStatus
  patient_name: string | null
  patient_phone: string | null
  doctor_name: string | null
  specialization: string | null
  doctor_image: string | null
  previous_date: string | null
  previous_reason: string | null
  previous_notes: string | null
}

export interface Notification {
  id: string
  title: string
  message: string
  type: string
  is_read: boolean
  created_at: string
}

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string }
