import Link from 'next/link'
import { MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function SignUpSuccessPage() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
        <MailCheck className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-bold text-foreground">Check your email</h1>
      <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
        If this email can be registered, we&apos;ve sent a confirmation link to it. Confirm your address, then sign in to book your first appointment.
      </p>
      <Button render={<Link href="/auth/login" />} nativeButton={false}>
        Back to sign in
      </Button>
    </div>
  )
}
