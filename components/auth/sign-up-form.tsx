'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Fields = 'fullName' | 'phone' | 'email' | 'password' | 'confirm'

export function SignUpForm() {
  const router = useRouter()
  const [values, setValues] = useState<Record<Fields, string>>({ fullName: '', phone: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const set = (k: Fields) => (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [k]: e.target.value }))

  function validate() {
    const e: Partial<Record<Fields, string>> = {}
    if (values.fullName.trim().length < 3) e.fullName = 'Enter your full name.'
    if (!/^\+?[\d\s-]{10,15}$/.test(values.phone.trim())) e.phone = 'Enter a valid phone number (10–15 digits).'
    if (!/^\S+@\S+\.\S+$/.test(values.email)) e.email = 'Enter a valid email address.'
    if (values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/\d/.test(values.password))
      e.password = 'At least 8 characters with letters and numbers.'
    if (values.confirm !== values.password) e.confirm = 'Passwords do not match.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    if (!validate()) return
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
        data: { full_name: values.fullName.trim(), phone: values.phone.trim() },
      },
    })
    setLoading(false)
    if (error) {
      const m = error.message.toLowerCase()
      if (error.status === 429 || m.includes('rate limit')) return setFormError('Too many attempts. Please wait a few minutes and try again.')
      if (m.includes('password')) return setFormError('That password is too weak. Choose a stronger one.')
      if (m.includes('invalid') && m.includes('email')) return setFormError('This email address cannot be used. Try a different one.')
      if (m.includes('already registered')) return router.push('/auth/sign-up-success')
      return setFormError('We could not create your account right now. Please try again.')
    }
    router.push('/auth/sign-up-success')
  }

  const field = (id: Fields, label: string, type = 'text', autoComplete?: string, placeholder?: string) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={values[id]}
        onChange={set(id)}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        className="h-10"
      />
      {errors[id] && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {errors[id]}
        </p>
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold text-foreground">Patient registration</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">Create your account to book appointments and track follow-ups.</p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {field('fullName', 'Full name', 'text', 'name', 'Priya Nair')}
        <div className="grid gap-4 sm:grid-cols-2">
          {field('phone', 'Phone', 'tel', 'tel', '+91 98765 43210')}
          {field('email', 'Email', 'email', 'email', 'you@example.com')}
        </div>
        {field('password', 'Password', 'password', 'new-password')}
        {field('confirm', 'Confirm password', 'password', 'new-password')}
        {formError && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}
        <Button type="submit" className="h-10" disabled={loading}>
          {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
          Create account
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Already registered?{' '}
        <Link href="/auth/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
