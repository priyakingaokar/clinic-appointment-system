import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Profile, Role } from '@/lib/types'

export const getSession = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase
    .from('users')
    .select('id, full_name, email, phone, role, created_at')
    .eq('id', user.id)
    .single<Profile>()
  if (!profile) return null
  return { supabase, user, profile }
})

export async function requireRole(role: Role) {
  const session = await getSession()
  if (!session) redirect('/auth/login')
  if (session.profile.role !== role) redirect(roleHome(session.profile.role))
  return session
}

export function roleHome(role: Role) {
  return role === 'admin' ? '/admin' : role === 'doctor' ? '/doctor' : '/patient'
}
