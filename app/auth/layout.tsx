import Image from 'next/image'
import { CalendarCheck, ShieldCheck, BellRing } from 'lucide-react'
import { Logo } from '@/components/brand/logo'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-8 p-6 md:p-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">{children}</div>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Protected by role-based access control. Your medical data is only visible to you and your care team.
        </p>
      </div>
      <div className="relative hidden overflow-hidden bg-secondary lg:block">
        <Image src="/images/clinic-hero.png" alt="" fill priority className="object-cover" sizes="50vw" />
        <div className="absolute inset-x-6 bottom-6 flex flex-col gap-4 rounded-2xl bg-card/95 p-6 shadow-lg backdrop-blur">
          <p className="font-heading text-lg font-semibold text-foreground text-balance">
            Care that keeps track of you — from first visit to every follow-up.
          </p>
          <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2.5">
              <CalendarCheck className="size-4 text-primary" aria-hidden="true" /> Book real-time slots with specialists
            </li>
            <li className="flex items-center gap-2.5">
              <BellRing className="size-4 text-primary" aria-hidden="true" /> Automatic reminders before follow-ups
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" /> Secure records with row-level security
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
