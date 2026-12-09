import Image from 'next/image'
import Link from 'next/link'
import {
  Activity,
  Baby,
  Bone,
  CalendarCheck,
  Clock,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Syringe,
  BellRing,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/brand/logo'
import { DoctorCard } from '@/components/doctors/doctor-card'
import type { DoctorWithUser } from '@/lib/types'

export function Hero({ doctorCount }: { doctorCount: number }) {
  return (
    <section id="home" className="scroll-mt-16 bg-card">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:px-6 lg:grid-cols-2 lg:py-20">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
            <ShieldCheck className="size-3.5" aria-hidden="true" /> NABH-accredited multi-speciality clinic
          </span>
          <h1 className="text-4xl font-extrabold leading-tight text-foreground text-balance md:text-5xl">
            Book Your Appointment <span className="text-primary">Easily</span>
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-muted-foreground text-pretty">
            See real-time availability for {doctorCount} specialists, reserve a slot in under a minute, and get reminded before every follow-up — all from one secure patient portal.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button render={<Link href="/patient/book" />} nativeButton={false} className="h-11 px-5 text-base">
              <CalendarCheck aria-hidden="true" /> Book Appointment
            </Button>
            <Button variant="outline" render={<a href="#doctors" />} nativeButton={false} className="h-11 px-5 text-base">
              Meet our doctors
            </Button>
          </div>
          <dl className="grid max-w-md grid-cols-3 gap-4 border-t pt-6">
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Open</dt>
              <dd className="text-sm font-semibold text-foreground">Mon – Sat</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Hours</dt>
              <dd className="text-sm font-semibold text-foreground">9 AM – 6 PM</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Emergency</dt>
              <dd className="text-sm font-semibold text-foreground">24 × 7</dd>
            </div>
          </dl>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border shadow-sm">
            <Image src="/images/clinic-hero.png" alt="A doctor consulting with a patient at MediNest Clinic" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-md md:left-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BellRing className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <p className="text-sm font-semibold text-foreground">Follow-up reminder</p>
              <p className="text-xs text-muted-foreground">Dr. Sharma · Tomorrow, 10:30 AM</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function DoctorsSection({ doctors }: { doctors: DoctorWithUser[] }) {
  return (
    <section id="doctors" className="scroll-mt-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-primary">Available doctors</p>
            <h2 className="text-3xl font-bold text-foreground text-balance">Specialists you can book today</h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">Live consultation hours from our scheduling system. Pick a doctor and choose an open slot.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => (
            <DoctorCard
              key={d.id}
              doctor={d}
              footer={
                <Button
                  variant={d.is_available ? 'default' : 'outline'}
                  disabled={!d.is_available}
                  render={d.is_available ? <Link href={`/patient/book?doctor=${d.id}`} /> : undefined}
                  nativeButton={!d.is_available}
                  className="mt-auto h-9"
                >
                  {d.is_available ? 'Book with this doctor' : 'Currently unavailable'}
                </Button>
              }
            />
          ))}
        </div>
      </div>
    </section>
  )
}

const SERVICES = [
  { icon: HeartPulse, title: 'Cardiology', text: 'ECG, echo, BP monitoring and preventive heart check-ups.' },
  { icon: Bone, title: 'Orthopedics', text: 'Joint pain, fractures, sports injuries and physiotherapy plans.' },
  { icon: Baby, title: 'Pediatrics', text: 'Well-baby visits, growth tracking and complete vaccination schedules.' },
  { icon: Sparkles, title: 'Dermatology', text: 'Acne, allergies, hair and skin conditions with evidence-based care.' },
  { icon: Activity, title: 'Diagnostics', text: 'In-house pathology lab with same-day reports for routine tests.' },
  { icon: Syringe, title: 'Preventive care', text: 'Annual health packages, immunisation and lifestyle counselling.' },
]

export function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-16 bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:px-6">
        <div className="flex max-w-2xl flex-col gap-2">
          <p className="text-sm font-semibold text-primary">Clinic services</p>
          <h2 className="text-3xl font-bold text-foreground text-balance">Comprehensive outpatient care under one roof</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <div key={s.title} className="flex flex-col gap-3 rounded-2xl border bg-background p-5">
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary">
                <s.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold text-foreground">{s.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AboutSection() {
  const steps = [
    { icon: Stethoscope, title: 'Choose a specialist', text: 'Filter by specialization and see each doctor’s qualifications and hours.' },
    { icon: CalendarCheck, title: 'Pick an open slot', text: 'Only free slots are shown, and the system blocks double bookings automatically.' },
    { icon: BellRing, title: 'Stay on track', text: 'Get confirmations, cancellations and reminders before every follow-up.' },
  ]
  return (
    <section id="about" className="scroll-mt-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:px-6 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-semibold text-primary">About us</p>
          <h2 className="text-3xl font-bold text-foreground text-balance">Serving families in Mumbai since 2009</h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            MediNest is a multi-speciality outpatient clinic with six consulting rooms, an in-house lab and a team of experienced specialists. Our digital
            appointment and follow-up system means shorter waiting times for patients and organised schedules for doctors.
          </p>
          <p className="text-base leading-relaxed text-muted-foreground">
            Patient records are protected with role-based access — only you, your treating doctor and clinic administrators can see your medical information.
          </p>
        </div>
        <ol className="flex flex-col gap-4">
          {steps.map((s) => (
            <li key={s.title} className="flex gap-4 rounded-2xl border bg-card p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <s.icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-base font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function ContactFooter() {
  return (
    <footer id="contact" className="scroll-mt-16 border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4 md:px-6">
        <div className="flex flex-col gap-3 md:col-span-2">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Clinic Appointment and Follow-Up Management System — online booking, doctor scheduling and automated follow-up reminders.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-foreground">Contact</h2>
          <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> 14 Linking Road, Bandra West, Mumbai 400050
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <a href="tel:+912240001234" className="hover:text-foreground">
                +91 22 4000 1234
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <a href="mailto:care@medinest.health" className="hover:text-foreground">
                care@medinest.health
              </a>
            </li>
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-foreground">Clinic hours</h2>
          <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-primary" aria-hidden="true" /> Mon – Sat: 9:00 AM – 6:00 PM
            </li>
            <li className="flex items-center gap-2">
              <Clock className="size-4 shrink-0 text-primary" aria-hidden="true" /> Sunday: Emergency only
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted-foreground md:px-6">© {new Date().getFullYear()} MediNest Clinic. All rights reserved.</p>
      </div>
    </footer>
  )
}
