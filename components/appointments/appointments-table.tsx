import { CalendarX2 } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { EmptyState } from '@/components/dashboard/page-header'
import { AppointmentActions } from '@/components/appointments/appointment-actions'
import { DoctorAvatar } from '@/components/doctors/doctor-card'
import { formatDate, formatTime, initials } from '@/lib/format'
import type { AppointmentDetail, Role } from '@/lib/types'

export function AppointmentsTable({ rows, role, emptyText = 'No appointments match these filters.' }: { rows: AppointmentDetail[]; role: Role; emptyText?: string }) {
  if (!rows.length) return <EmptyState icon={CalendarX2} title="No appointments" description={emptyText} />
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {role !== 'patient' && <TableHead className="pl-5">Patient</TableHead>}
          {role !== 'doctor' && <TableHead className={role === 'patient' ? 'pl-5' : undefined}>Doctor</TableHead>}
          <TableHead>Date &amp; time</TableHead>
          <TableHead className="hidden md:table-cell">Reason</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="pr-5 text-right">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((a) => (
          <TableRow key={a.id}>
            {role !== 'patient' && (
              <TableCell className="pl-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                    {initials(a.patient_name)}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-foreground">{a.patient_name}</span>
                    <span className="truncate text-xs text-muted-foreground">{a.patient_phone ?? a.patient_email}</span>
                  </div>
                </div>
              </TableCell>
            )}
            {role !== 'doctor' && (
              <TableCell className={role === 'patient' ? 'pl-5' : undefined}>
                <div className="flex items-center gap-3">
                  <DoctorAvatar src={a.doctor_image} name={a.doctor_name ?? ''} className="size-9 rounded-full" />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-foreground">{a.doctor_name}</span>
                    <span className="truncate text-xs text-muted-foreground">{a.specialization}</span>
                  </div>
                </div>
              </TableCell>
            )}
            <TableCell>
              <div className="flex flex-col">
                <span className="font-medium text-foreground">{formatDate(a.appointment_date)}</span>
                <span className="text-xs text-muted-foreground">{formatTime(a.time_slot)}</span>
              </div>
            </TableCell>
            <TableCell className="hidden max-w-64 md:table-cell">
              <span className="line-clamp-2 whitespace-normal text-muted-foreground">{a.reason}</span>
            </TableCell>
            <TableCell>
              <div className="flex flex-col items-start gap-1">
                <StatusBadge status={a.status} />
                {a.is_follow_up && <span className="text-xs text-muted-foreground">Follow-up visit</span>}
              </div>
            </TableCell>
            <TableCell className="pr-5 text-right">
              <AppointmentActions appointment={a} role={role} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
