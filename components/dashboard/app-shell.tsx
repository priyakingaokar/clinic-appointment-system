'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  Bell,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  ChartColumn,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  Repeat,
  Stethoscope,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { initials } from '@/lib/format'
import type { Role } from '@/lib/types'

type NavItem = { href: string; label: string; icon: LucideIcon }

const NAV: Record<Role, NavItem[]> = {
  admin: [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/appointments', label: 'Appointments', icon: CalendarDays },
    { href: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
    { href: '/admin/patients', label: 'Patients', icon: Users },
    { href: '/admin/reports', label: 'Reports', icon: ChartColumn },
  ],
  doctor: [
    { href: '/doctor', label: 'Overview', icon: LayoutDashboard },
    { href: '/doctor/appointments', label: 'Appointments', icon: CalendarDays },
    { href: '/doctor/follow-ups', label: 'Follow-ups', icon: Repeat },
    { href: '/doctor/patients', label: 'My patients', icon: Users },
    { href: '/doctor/availability', label: 'Availability', icon: Clock },
    { href: '/doctor/notifications', label: 'Notifications', icon: Bell },
  ],
  patient: [
    { href: '/patient', label: 'Overview', icon: LayoutDashboard },
    { href: '/patient/book', label: 'Book appointment', icon: CalendarPlus },
    { href: '/patient/appointments', label: 'My appointments', icon: CalendarClock },
    { href: '/patient/follow-ups', label: 'Follow-ups', icon: Repeat },
    { href: '/patient/notifications', label: 'Notifications', icon: Bell },
    { href: '/patient/profile', label: 'Profile', icon: UserRound },
  ],
}

const ROLE_LABEL: Record<Role, string> = { admin: 'Administrator', doctor: 'Doctor', patient: 'Patient' }

function NavLinks({ role, unread, onNavigate }: { role: Role; unread: number; onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV[role].map((item) => {
        const active = item.href === `/${role}` ? pathname === item.href : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <item.icon className="size-4.5" aria-hidden="true" />
            <span className="flex-1">{item.label}</span>
            {item.label === 'Notifications' && unread > 0 && (
              <span
                className={cn(
                  'rounded-full px-1.5 text-xs font-semibold tabular-nums',
                  active ? 'bg-primary-foreground text-primary' : 'bg-primary text-primary-foreground',
                )}
              >
                {unread}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

export function AppShell({
  role,
  name,
  email,
  unread = 0,
  children,
}: {
  role: Role
  name: string
  email: string
  unread?: number
  children: React.ReactNode
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function signOut() {
    await createClient().auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col gap-6 border-r bg-sidebar p-4 lg:flex">
        <Logo href={`/${role}`} className="px-2 pt-2" />
        <NavLinks role={role} unread={unread} />
        <div className="mt-auto flex flex-col gap-1 rounded-xl bg-accent p-4">
          <p className="text-xs font-semibold text-accent-foreground">Need help?</p>
          <p className="text-xs leading-relaxed text-accent-foreground/80">Front desk: +91 22 4000 1234</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-card/90 px-4 backdrop-blur md:px-8">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-6 p-4">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Logo href={`/${role}`} className="px-2 pt-2" />
              <NavLinks role={role} unread={unread} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <p className="hidden text-sm text-muted-foreground sm:block">
            <span className="font-medium text-foreground">{ROLE_LABEL[role]}</span> portal
          </p>

          <div className="ml-auto flex items-center gap-2">
            {role !== 'admin' && (
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
                render={<Link href={`/${role}/notifications`} />}
                nativeButton={false}
              >
                <Bell />
                {unread > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive" aria-hidden="true" />}
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" className="h-10 gap-2.5 px-2" aria-label="Account menu" />}
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                  {initials(name)}
                </span>
                <span className="hidden max-w-40 truncate text-sm font-medium md:block">{name}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="truncate text-sm font-medium text-foreground">{name}</span>
                    <span className="truncate text-xs font-normal text-muted-foreground">{email}</span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {role === 'patient' && (
                  <DropdownMenuItem onClick={() => router.push('/patient/profile')}>
                    <UserRound /> Profile
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => router.push('/')}>
                  <LayoutDashboard /> Clinic website
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={signOut}>
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-6 p-4 md:p-8">{children}</main>
      </div>
    </div>
  )
}
