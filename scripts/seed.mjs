// Seeds demo accounts and data. Run: node --env-file=.env.development.local scripts/seed.mjs
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) throw new Error('Missing Supabase env vars')
const db = createClient(url, key, { auth: { persistSession: false } })

const PASSWORD = 'Demo@1234'

const admin = { email: 'admin@medinest.health', full_name: 'Meera Desai', phone: '+91 98200 11001' }

const doctors = [
  { email: 'ananya.sharma@medinest.health', full_name: 'Dr. Ananya Sharma', phone: '+91 98200 12001', specialization: 'Cardiology', qualification: 'MBBS, MD (Cardiology)', experience_years: 12, consultation_fee: 800, room: 'Block A · 104', image_url: '/doctors/ananya-sharma.png', bio: 'Interventional cardiologist focused on preventive heart care and hypertension management.', days: [1, 2, 3, 4, 5], start: '09:00', end: '14:00' },
  { email: 'rohan.mehta@medinest.health', full_name: 'Dr. Rohan Mehta', phone: '+91 98200 12002', specialization: 'Orthopedics', qualification: 'MBBS, MS (Orthopedics)', experience_years: 9, consultation_fee: 700, room: 'Block B · 210', image_url: '/doctors/rohan-mehta.png', bio: 'Sports injuries, joint pain, and post-operative rehabilitation.', days: [1, 3, 5, 6], start: '10:00', end: '16:00' },
  { email: 'kavya.iyer@medinest.health', full_name: 'Dr. Kavya Iyer', phone: '+91 98200 12003', specialization: 'Pediatrics', qualification: 'MBBS, DCH', experience_years: 7, consultation_fee: 600, room: 'Block A · 112', image_url: '/doctors/kavya-iyer.png', bio: 'Child health, vaccinations, and developmental check-ups for newborns to teens.', days: [1, 2, 3, 4, 5, 6], start: '09:30', end: '13:30' },
  { email: 'arjun.patel@medinest.health', full_name: 'Dr. Arjun Patel', phone: '+91 98200 12004', specialization: 'Dermatology', qualification: 'MBBS, MD (Dermatology)', experience_years: 10, consultation_fee: 650, room: 'Block C · 305', image_url: '/doctors/arjun-patel.png', bio: 'Clinical dermatology, acne, eczema, and skin allergy treatment.', days: [2, 4, 6], start: '11:00', end: '17:00' },
  { email: 'sneha.kulkarni@medinest.health', full_name: 'Dr. Sneha Kulkarni', phone: '+91 98200 12005', specialization: 'General Medicine', qualification: 'MBBS, MD (Internal Medicine)', experience_years: 15, consultation_fee: 500, room: 'Block A · 101', image_url: '/doctors/sneha-kulkarni.png', bio: 'Diabetes, thyroid, fever, and long-term chronic disease management.', days: [1, 2, 3, 4, 5, 6], start: '09:00', end: '17:00' },
  { email: 'vikram.rao@medinest.health', full_name: 'Dr. Vikram Rao', phone: '+91 98200 12006', specialization: 'Neurology', qualification: 'MBBS, MD, DM (Neurology)', experience_years: 14, consultation_fee: 1000, room: 'Block B · 220', image_url: '/doctors/vikram-rao.png', bio: 'Migraine, epilepsy, stroke recovery, and nerve disorders.', days: [1, 3, 5], start: '12:00', end: '18:00' },
]

const patients = [
  { email: 'priya.nair@example.org', full_name: 'Priya Nair', phone: '+91 99300 21001', date_of_birth: '1998-04-12', gender: 'Female', blood_group: 'B+', address: 'Andheri West, Mumbai', medical_notes: 'Mild asthma. Allergic to penicillin.' },
  { email: 'rahul.verma@example.org', full_name: 'Rahul Verma', phone: '+91 99300 21002', date_of_birth: '1985-09-30', gender: 'Male', blood_group: 'O+', address: 'Kothrud, Pune', medical_notes: 'Hypertension, on amlodipine 5mg.' },
  { email: 'aisha.khan@example.org', full_name: 'Aisha Khan', phone: '+91 99300 21003', date_of_birth: '1992-01-18', gender: 'Female', blood_group: 'A+', address: 'Bandra East, Mumbai', medical_notes: 'Recurrent migraines.' },
  { email: 'karan.singh@example.org', full_name: 'Karan Singh', phone: '+91 99300 21004', date_of_birth: '1979-11-05', gender: 'Male', blood_group: 'AB+', address: 'Thane West', medical_notes: 'Type 2 diabetes, HbA1c 7.2.' },
  { email: 'neha.joshi@example.org', full_name: 'Neha Joshi', phone: '+91 99300 21005', date_of_birth: '2001-06-22', gender: 'Female', blood_group: 'O-', address: 'Vashi, Navi Mumbai', medical_notes: 'Seasonal skin allergy.' },
  { email: 'aditya.kumar@example.org', full_name: 'Aditya Kumar', phone: '+91 99300 21006', date_of_birth: '1995-03-14', gender: 'Male', blood_group: 'B-', address: 'Powai, Mumbai', medical_notes: 'ACL reconstruction (2025).' },
  { email: 'sana.shaikh@example.org', full_name: 'Sana Shaikh', phone: '+91 99300 21007', date_of_birth: '2018-08-09', gender: 'Female', blood_group: 'A-', address: 'Kurla, Mumbai', medical_notes: 'Pediatric patient. Vaccinations up to date.' },
  { email: 'manish.gupta@example.org', full_name: 'Manish Gupta', phone: '+91 99300 21008', date_of_birth: '1968-12-01', gender: 'Male', blood_group: 'O+', address: 'Dadar, Mumbai', medical_notes: 'Post-stroke recovery, on aspirin.' },
  { email: 'ritu.pandey@example.org', full_name: 'Ritu Pandey', phone: '+91 99300 21009', date_of_birth: '1990-07-27', gender: 'Female', blood_group: 'B+', address: 'Malad East, Mumbai', medical_notes: 'Hypothyroidism.' },
  { email: 'farhan.ali@example.org', full_name: 'Farhan Ali', phone: '+91 99300 21010', date_of_birth: '1988-02-16', gender: 'Male', blood_group: 'A+', address: 'Chembur, Mumbai', medical_notes: 'Lower back pain.' },
]

const reasons = {
  Cardiology: ['Chest discomfort during exercise', 'Blood pressure review', 'ECG follow-up', 'Palpitations'],
  Orthopedics: ['Knee pain after running', 'Lower back pain', 'Shoulder stiffness', 'Post-surgery review'],
  Pediatrics: ['Vaccination schedule', 'Fever and cough', 'Growth check-up', 'Ear infection'],
  Dermatology: ['Acne treatment', 'Skin rash and itching', 'Eczema flare-up', 'Hair fall consultation'],
  'General Medicine': ['Diabetes review', 'Thyroid check', 'Persistent fever', 'Annual health check-up'],
  Neurology: ['Recurring migraines', 'Numbness in hands', 'Dizziness episodes', 'Stroke recovery review'],
}

async function ensureUser(u) {
  const { data, error } = await db.auth.admin.createUser({
    email: u.email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: u.full_name, phone: u.phone },
  })
  if (data?.user) return data.user.id
  if (error && !/already/i.test(error.message)) throw error
  const { data: list } = await db.auth.admin.listUsers({ perPage: 200 })
  return list.users.find((x) => x.email === u.email).id
}

let seed = 42
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const pick = (arr) => arr[Math.floor(rand() * arr.length)]
const iso = (d) => d.toISOString().slice(0, 10)

function slotsFor(start, end) {
  const out = []
  let [h, m] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  while (h * 60 + m < eh * 60 + em) {
    out.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`)
    m += 30
    if (m >= 60) { h += 1; m -= 60 }
  }
  return out
}

async function main() {
  const adminId = await ensureUser(admin)
  await db.from('users').update({ role: 'admin' }).eq('id', adminId)
  await db.from('patients').delete().eq('id', adminId)

  const doctorIds = []
  for (const d of doctors) {
    const id = await ensureUser(d)
    doctorIds.push(id)
    await db.from('users').update({ role: 'doctor' }).eq('id', id)
    await db.from('patients').delete().eq('id', id)
    const { error } = await db.from('doctors').upsert({
      id, specialization: d.specialization, qualification: d.qualification, experience_years: d.experience_years,
      consultation_fee: d.consultation_fee, bio: d.bio, image_url: d.image_url, room: d.room, is_available: true,
    })
    if (error) throw error
    await db.from('doctor_availability').delete().eq('doctor_id', id)
    const { error: aErr } = await db.from('doctor_availability').insert(
      d.days.map((day) => ({ doctor_id: id, day_of_week: day, start_time: d.start, end_time: d.end, slot_minutes: 30 })),
    )
    if (aErr) throw aErr
  }

  const patientIds = []
  for (const p of patients) {
    const id = await ensureUser(p)
    patientIds.push(id)
    const { email, full_name, phone, ...profile } = p
    await db.from('patients').update(profile).eq('id', id)
  }

  await db.from('appointments').delete().in('doctor_id', doctorIds)

  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const used = new Set()
  const rows = []
  for (let offset = -75; offset <= 21; offset++) {
    const date = new Date(today)
    date.setUTCDate(today.getUTCDate() + offset)
    const dow = date.getUTCDay()
    doctors.forEach((d, di) => {
      if (!d.days.includes(dow)) return
      const count = offset === 0 ? 3 : Math.floor(rand() * 3)
      const slots = slotsFor(d.start, d.end)
      for (let i = 0; i < count; i++) {
        const slot = pick(slots)
        const keyStr = `${di}-${iso(date)}-${slot}`
        if (used.has(keyStr)) continue
        used.add(keyStr)
        let status
        if (offset < 0) status = rand() < 0.82 ? 'completed' : 'cancelled'
        else if (offset === 0) status = pick(['confirmed', 'confirmed', 'pending'])
        else status = rand() < 0.55 ? 'confirmed' : rand() < 0.9 ? 'pending' : 'cancelled'
        rows.push({
          patient_id: pick(patientIds),
          doctor_id: doctorIds[di],
          appointment_date: iso(date),
          time_slot: slot,
          reason: pick(reasons[d.specialization]),
          status,
          doctor_notes: status === 'completed' ? pick(['Vitals stable. Continue current medication.', 'Prescribed medication for 7 days.', 'Advised lifestyle changes and review.', 'Lab tests ordered; review reports at follow-up.']) : null,
          reminder_sent: offset < 0,
        })
      }
    })
  }

  // Guarantee the primary demo patient has a rich history.
  const priya = patientIds[0]
  const extra = [
    { off: -40, di: 4, slot: '10:00:00', status: 'completed', reason: 'Persistent fever', notes: 'Viral fever. Paracetamol prescribed; CBC ordered.' },
    { off: -21, di: 0, slot: '09:30:00', status: 'completed', reason: 'Palpitations', notes: 'ECG normal. Advised reduced caffeine. Follow-up in 4 weeks.' },
    { off: -9, di: 3, slot: '11:30:00', status: 'cancelled', reason: 'Skin rash and itching', notes: null },
    { off: 1, di: 4, slot: '11:00:00', status: 'confirmed', reason: 'Annual health check-up', notes: null },
    { off: 6, di: 2, slot: '10:30:00', status: 'pending', reason: 'Vaccination schedule', notes: null },
  ]
  for (const e of extra) {
    const date = new Date(today)
    date.setUTCDate(today.getUTCDate() + e.off)
    const d = doctors[e.di]
    while (!d.days.includes(date.getUTCDay())) date.setUTCDate(date.getUTCDate() + 1)
    const keyStr = `${e.di}-${iso(date)}-${e.slot}`
    const idx = rows.findIndex((r) => r.doctor_id === doctorIds[e.di] && r.appointment_date === iso(date) && r.time_slot === e.slot)
    if (idx >= 0) rows.splice(idx, 1)
    used.add(keyStr)
    rows.push({ patient_id: priya, doctor_id: doctorIds[e.di], appointment_date: iso(date), time_slot: e.slot, reason: e.reason, status: e.status, doctor_notes: e.notes, reminder_sent: e.off < 0 })
  }

  for (let i = 0; i < rows.length; i += 100) {
    const { error } = await db.from('appointments').insert(rows.slice(i, i + 100))
    if (error) throw error
  }

  const { data: completed } = await db
    .from('appointments')
    .select('id, patient_id, doctor_id, appointment_date, time_slot')
    .eq('status', 'completed')
    .order('appointment_date', { ascending: false })
    .limit(60)

  const followUps = []
  completed.forEach((a, i) => {
    if (i % 3 !== 0 && a.patient_id !== priya) return
    const base = new Date(a.appointment_date + 'T00:00:00Z')
    base.setUTCDate(base.getUTCDate() + 28)
    const isFuture = base >= today
    followUps.push({
      appointment_id: a.id, patient_id: a.patient_id, doctor_id: a.doctor_id,
      follow_up_date: iso(base), follow_up_time: a.time_slot,
      notes: pick(['Review lab reports.', 'Check medication response.', 'Re-evaluate symptoms.', 'Routine progress review.']),
      status: isFuture ? 'upcoming' : rand() < 0.8 ? 'completed' : 'cancelled',
    })
  })
  if (followUps.length) {
    const { error } = await db.from('follow_ups').insert(followUps)
    if (error) throw error
  }

  // Keep notification feeds readable: drop seed noise, keep only recent ones.
  const cutoff = new Date(Date.now() - 1000).toISOString()
  await db.from('notifications').delete().lt('created_at', cutoff)
  const notes = [
    { user_id: priya, title: 'Appointment confirmed', message: 'Dr. Sneha Kulkarni confirmed your annual health check-up.', type: 'confirmation' },
    { user_id: priya, title: 'Follow-up scheduled', message: 'Dr. Ananya Sharma scheduled a follow-up to review your ECG.', type: 'follow_up' },
    { user_id: priya, title: 'Appointment cancelled', message: 'Your dermatology appointment with Dr. Arjun Patel was cancelled.', type: 'cancellation', is_read: true },
    { user_id: doctorIds[0], title: 'New appointment request', message: 'You have new appointment requests awaiting confirmation.', type: 'booking' },
    { user_id: adminId, title: 'Welcome to MediNest', message: 'Your admin console is ready. Review today\u2019s schedule and pending requests.', type: 'info' },
  ]
  await db.from('notifications').insert(notes)

  console.log(`Seeded: 1 admin, ${doctorIds.length} doctors, ${patientIds.length} patients, ${rows.length} appointments, ${followUps.length} follow-ups`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
