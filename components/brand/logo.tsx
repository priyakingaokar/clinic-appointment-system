import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn('flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground', className)}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
    </span>
  )
}

export function Logo({ href = '/', className, subtitle = true }: { href?: string; className?: string; subtitle?: boolean }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="flex flex-col leading-tight">
        <span className="font-heading text-base font-bold text-foreground">MediNest</span>
        {subtitle && <span className="text-xs text-muted-foreground">Clinic &amp; Care</span>}
      </span>
    </Link>
  )
}
