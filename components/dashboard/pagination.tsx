import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export const PAGE_SIZE = 10

export function pageRange(page: number, size = PAGE_SIZE) {
  return [(page - 1) * size, page * size - 1] as const
}

export function parsePage(v: string | string[] | undefined) {
  const n = Number(Array.isArray(v) ? v[0] : v)
  return Number.isInteger(n) && n > 0 ? n : 1
}

export function Pagination({
  basePath,
  params,
  page,
  total,
  size = PAGE_SIZE,
}: {
  basePath: string
  params: Record<string, string | string[] | undefined>
  page: number
  total: number
  size?: number
}) {
  const pages = Math.max(1, Math.ceil(total / size))
  const href = (p: number) => {
    const sp = new URLSearchParams()
    for (const [k, v] of Object.entries(params)) if (typeof v === 'string' && v && k !== 'page') sp.set(k, v)
    if (p > 1) sp.set('page', String(p))
    const qs = sp.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }
  const from = total === 0 ? 0 : (page - 1) * size + 1
  const to = Math.min(page * size, total)
  const linkCls = 'inline-flex h-8 items-center gap-1 rounded-lg border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted'
  const disabledCls = 'pointer-events-none opacity-40'

  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-3 border-t px-5 py-3 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Showing <span className="font-medium text-foreground">{from}</span>–<span className="font-medium text-foreground">{to}</span> of{' '}
        <span className="font-medium text-foreground">{total}</span>
      </p>
      <div className="flex items-center gap-2">
        <Link href={href(page - 1)} aria-disabled={page <= 1} className={cn(linkCls, page <= 1 && disabledCls)}>
          <ChevronLeft className="size-4" aria-hidden="true" /> Prev
        </Link>
        <span className="text-xs text-muted-foreground tabular-nums">
          Page {Math.min(page, pages)} of {pages}
        </span>
        <Link href={href(page + 1)} aria-disabled={page >= pages} className={cn(linkCls, page >= pages && disabledCls)}>
          Next <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </nav>
  )
}
