'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Loader2, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export type FilterOption = { value: string; label: string }
export type SelectFilter = { key: string; label: string; options: FilterOption[] }

export function FilterBar({
  searchPlaceholder = 'Search…',
  selects = [],
  showDate = false,
}: {
  searchPlaceholder?: string
  selects?: SelectFilter[]
  showDate?: boolean
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()
  const [q, setQ] = useState(params.get('q') ?? '')

  function update(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString())
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v)
      else sp.delete(k)
    }
    sp.delete('page')
    startTransition(() => router.replace(`${pathname}?${sp.toString()}`, { scroll: false }))
  }

  const hasFilters = ['q', 'date', ...selects.map((s) => s.key)].some((k) => params.get(k))

  return (
    <div className="flex flex-col gap-3 border-b px-5 py-4 lg:flex-row lg:items-center">
      <form
        role="search"
        className="relative flex-1"
        onSubmit={(e) => {
          e.preventDefault()
          update({ q: q.trim() || null })
        }}
      >
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          aria-label="Search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onBlur={() => q.trim() !== (params.get('q') ?? '') && update({ q: q.trim() || null })}
          placeholder={searchPlaceholder}
          className="h-9 pl-9"
          maxLength={80}
        />
      </form>
      <div className="flex flex-wrap items-center gap-2">
        {selects.map((s) => {
          const items = [{ value: 'all', label: `All ${s.label.toLowerCase()}` }, ...s.options]
          return (
            <Select key={s.key} items={items} value={params.get(s.key) ?? 'all'} onValueChange={(v) => update({ [s.key]: v === 'all' || !v ? null : String(v) })}>
              <SelectTrigger aria-label={`Filter by ${s.label}`} className="h-9 min-w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {items.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        })}
        {showDate && (
          <Input
            type="date"
            aria-label="Filter by date"
            value={params.get('date') ?? ''}
            onChange={(e) => update({ date: e.target.value || null })}
            className="h-9 w-40"
          />
        )}
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9"
            onClick={() => {
              setQ('')
              update({ q: null, date: null, ...Object.fromEntries(selects.map((s) => [s.key, null])) })
            }}
          >
            <X aria-hidden="true" /> Clear
          </Button>
        )}
        {pending && <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Loading" />}
      </div>
    </div>
  )
}
