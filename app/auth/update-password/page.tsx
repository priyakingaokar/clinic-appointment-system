import type { Metadata } from 'next'
import { UpdatePasswordForm } from '@/components/auth/update-password-form'

export const metadata: Metadata = { title: 'Set a new password' }

export default function UpdatePasswordPage() {
  return <UpdatePasswordForm />
}
