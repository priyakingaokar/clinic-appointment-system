import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DAY_SHORT, todayISO } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { AppointmentStatus } from '@/lib/types'

export function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(Date.UTC(y, m - 1 + delta, 1))
  return d.toISOString().slice(0, 7)
}

export function monthBounds(month: string) {
  const start = `${month}-01`
  const end = `${shiftMonth(month, 1)}-01`
  return { start, end }
}

const DOT: Record<AppointmentStatus, string> = {
  pending: 'bg-warning',
  confirmed: 'bg-primary',
  completed: 'bg-success',
  cancelled: 'bg-destructive',
}

export function AppointmentsCalendar({
  month,
  basePath,
  rows,
}: {
  month: string
  basePath: string
  rows: { appointment_date: string; status: AppointmentStatus }[]
}) {
  const [y, m] = month.split('-').map(Number)
  const first = new Date(Date.UTC(y, m - 1, 1))
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const lead = first.getUTCDay()
  const today = todayISO()

  const byDay = new Map<string, Record<AppointmentStatus, number>>()
  for (const r of rows) {
    const rec = byDay.get(r.appointment_date) ?? { pending: 0, confirmed: 0, completed: 0, cancelled: 0 }
    rec[r.status]++
    byDay.set(r.appointment_date, rec)
  }

  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)]
  while (cells.length % 7) cells.push(null)

  const label = first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const navCls = 'inline-flex size-8 items-center justify-center rounded-lg border bg-card text-foreground hover:bg-muted'

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">{label}</h3>
        <div className="flex items-center gap-2">
          <Link href={`${basePath}?view=calendar&month=${shiftMonth(month, -1)}`} className={navCls} aria-label="Previous month">
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Link>
          <Link href={`${basePath}?view=calendar&month=${today.slice(0, 7)}`} className="inline-flex h-8 items-center rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted">
            Today
          </Link>
          <Link href={`${basePath}?view=calendar&month=${shiftMonth(month, 1)}`} className={navCls} aria-label="Next month">
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {DAY_SHORT.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((iso, i) => {
          if (!iso) return <div key={`e${i}`} className="aspect-square rounded-lg sm:aspect-auto sm:h-24" />
          const rec = byDay.get(iso)
          const total = rec ? Object.values(rec).reduce((a, b) => a + b, 0) : 0
          return (
            <Link
              key={iso}
              href={`${basePath}?date=${iso}`}
              aria-label={`${iso}: ${total} appointments`}
              className={cn(
                'flex aspect-square flex-col gap-1 rounded-lg border p-1.5 text-left transition-colors hover:border-primary sm:aspect-auto sm:h-24 sm:p-2',
                iso === today ? 'border-primary bg-accent' : 'bg-card',
              )}
            >
              <span className={cn('text-xs font-semibold', iso === today ? 'text-primary' : 'text-foreground')}>{Number(iso.slice(8))}</span>
              {total > 0 && (
                <>
                  <span className="hidden text-xs font-medium text-foreground sm:block">{total} appt{total > 1 ? 's' : ''}</span>
                  <span className="mt-auto flex flex-wrap gap-1">
                    {(Object.keys(DOT) as AppointmentStatus[])
                      .filter((s) => rec![s] > 0)
                      .map((s) => (
                        <span key={s} className={cn('size-1.5 rounded-full', DOT[s])} title={`${rec![s]} ${s}`} />
                      ))}
                  </span>
                </>
              )}
            </Link>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {(Object.keys(DOT) as AppointmentStatus[]).map((s) => (
          <span key={s} className="flex items-center gap-1.5 capitalize">
            <span className={cn('size-2 rounded-full', DOT[s])} aria-hidden="true" /> {s}
          </span>
        ))}
      </div>
    </div>
  )
}
