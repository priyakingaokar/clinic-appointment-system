import Image from 'next/image'
import { Clock, GraduationCap, MapPin } from 'lucide-react'
import { DAY_SHORT, formatTime, initials } from '@/lib/format'
import type { Availability, DoctorWithUser } from '@/lib/types'
import { cn } from '@/lib/utils'

export function scheduleSummary(avail: Availability[]) {
  if (!avail.length) return 'No consultation hours set'
  const sorted = [...avail].sort((a, b) => a.day_of_week - b.day_of_week)
  const days = sorted.map((a) => DAY_SHORT[a.day_of_week]).join(', ')
  const sameHours = sorted.every((a) => a.start_time === sorted[0].start_time && a.end_time === sorted[0].end_time)
  return sameHours ? `${days} · ${formatTime(sorted[0].start_time)} – ${formatTime(sorted[0].end_time)}` : `${days} · varying hours`
}

export function DoctorAvatar({ src, name, className }: { src: string | null; name: string; className?: string }) {
  return (
    <span className={cn('relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent text-sm font-semibold text-accent-foreground', className)}>
      {src ? <Image src={src} alt={`Portrait of ${name}`} fill sizes="96px" className="object-cover" /> : initials(name)}
    </span>
  )
}

export function AvailabilityPill({ available }: { available: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium',
        available ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground',
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {available ? 'Available' : 'Unavailable'}
    </span>
  )
}

export function DoctorCard({ doctor, footer }: { doctor: DoctorWithUser; footer?: React.ReactNode }) {
  const name = doctor.users?.full_name ?? 'Doctor'
  return (
    <article className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs">
      <div className="flex items-start gap-4">
        <DoctorAvatar src={doctor.image_url} name={name} className="size-16" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="truncate text-base font-semibold text-foreground">{name}</h3>
          <p className="text-sm font-medium text-primary">{doctor.specialization}</p>
          <AvailabilityPill available={doctor.is_available} />
        </div>
      </div>
      <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <GraduationCap className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {doctor.qualification} · {doctor.experience_years} yrs exp.
          </span>
        </li>
        <li className="flex items-center gap-2">
          <Clock className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{scheduleSummary(doctor.doctor_availability)}</span>
        </li>
        {doctor.room && (
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <span>
              {doctor.room} · ₹{doctor.consultation_fee}
            </span>
          </li>
        )}
      </ul>
      {footer}
    </article>
  )
}
