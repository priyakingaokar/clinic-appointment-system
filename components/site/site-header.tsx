'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'

const LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#doctors', label: 'Doctors' },
  { href: '#services', label: 'Services' },
  { href: '#about', label: 'About Us' },
  { href: '#contact', label: 'Contact' },
]

export function SiteHeader({ dashboardHref }: { dashboardHref: string | null }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-6">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {dashboardHref ? (
            <Button render={<Link href={dashboardHref} />} nativeButton={false} className="h-9 px-4">
              Go to dashboard
            </Button>
          ) : (
            <>
              <Button variant="ghost" render={<Link href="/auth/login" />} nativeButton={false} className="h-9">
                Sign in
              </Button>
              <Button render={<Link href="/patient/book" />} nativeButton={false} className="h-9 px-4">
                Book appointment
              </Button>
            </>
          )}
        </div>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <div className="border-t bg-card px-4 pb-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col py-2">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2">
            {dashboardHref ? (
              <Button render={<Link href={dashboardHref} />} nativeButton={false} className="h-10">
                Go to dashboard
              </Button>
            ) : (
              <>
                <Button render={<Link href="/patient/book" />} nativeButton={false} className="h-10">
                  Book appointment
                </Button>
                <Button variant="outline" render={<Link href="/auth/login" />} nativeButton={false} className="h-10">
                  Sign in
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
