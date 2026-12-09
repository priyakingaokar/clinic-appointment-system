'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, Stethoscope, User, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { Role } from '@/lib/types'

const ROLES: { value: Role; label: string; icon: typeof User; demo: string }[] = [
  { value: 'patient', label: 'Patient', icon: User, demo: 'priya.nair@example.org' },
  { value: 'doctor', label: 'Doctor', icon: Stethoscope, demo: 'ananya.sharma@medinest.health' },
  { value: 'admin', label: 'Admin', icon: ShieldCheck, demo: 'admin@medinest.health' },
]

const HOME: Record<Role, string> = { admin: '/admin', doctor: '/doctor', patient: '/patient' }

function friendlyError(message: string, status?: number) {
  const m = message.toLowerCase()
  if (m.includes('email not confirmed')) return 'Please confirm your email address before signing in. Check your inbox for the link.'
  if (status === 429 || m.includes('rate limit')) return 'Too many attempts. Please wait a minute and try again.'
  if (m.includes('invalid login credentials')) return 'Invalid email or password.'
  return 'Something went wrong while signing in. Please try again.'
}

export function LoginForm() {
  const router = useRouter()
  const [role, setRole] = useState<Role>('patient')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.')
    if (password.length < 6) return setError('Password must be at least 6 characters.')

    setLoading(true)
    const supabase = createClient()
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError || !data.user) {
      setLoading(false)
      return setError(friendlyError(authError?.message ?? '', authError?.status))
    }

    const { data: profile } = await supabase.from('users').select('role').eq('id', data.user.id).single<{ role: Role }>()
    if (!profile || profile.role !== role) {
      await supabase.auth.signOut()
      setLoading(false)
      const label = ROLES.find((r) => r.value === role)?.label.toLowerCase()
      return setError(`This account is not registered as a ${label}. Choose the correct role and try again.`)
    }

    router.push(HOME[profile.role])
    router.refresh()
  }

  const active = ROLES.find((r) => r.value === role)!

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">Sign in to manage your appointments and care.</p>
      </div>

      <div role="radiogroup" aria-label="Sign in as" className="grid grid-cols-3 gap-2 rounded-xl bg-muted p-1">
        {ROLES.map((r) => (
          <button
            key={r.value}
            type="button"
            role="radio"
            aria-checked={role === r.value}
            onClick={() => {
              setRole(r.value)
              setError(null)
            }}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition-colors',
              role === r.value ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <r.icon className="size-4" aria-hidden="true" />
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10" required />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/auth/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-10" required />
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="h-10" disabled={loading}>
          {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
          Sign in as {active.label}
        </Button>
      </form>

      <div className="flex flex-col gap-2 rounded-xl border border-dashed bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Demo account</p>
        <p className="text-sm text-foreground">
          <span className="font-mono">{active.demo}</span> · <span className="font-mono">Demo@1234</span>
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => {
            setEmail(active.demo)
            setPassword('Demo@1234')
            setError(null)
          }}
        >
          Fill {active.label.toLowerCase()} demo credentials
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        New patient?{' '}
        <Link href="/auth/sign-up" className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
