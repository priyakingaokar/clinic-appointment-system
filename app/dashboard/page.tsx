import { redirect } from 'next/navigation'
import { getSession, roleHome } from '@/lib/auth'

export default async function DashboardRedirect() {
  const session = await getSession()
  if (!session) redirect('/auth/login')
  redirect(roleHome(session.profile.role))
}
