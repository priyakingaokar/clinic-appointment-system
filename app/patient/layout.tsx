import { requireRole } from '@/lib/auth'
import { AppShell } from '@/components/dashboard/app-shell'

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await requireRole('patient')
  await supabase.rpc('generate_my_reminders')
  const { count } = await supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', profile.id).eq('is_read', false)
  return (
    <AppShell role="patient" name={profile.full_name || profile.email} email={profile.email} unread={count ?? 0}>
      {children}
    </AppShell>
  )
}
