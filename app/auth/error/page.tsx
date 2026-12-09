import Link from 'next/link'
import { TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function AuthErrorPage() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <TriangleAlert className="size-7" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-bold text-foreground">Link expired or invalid</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        This authentication link could not be verified. Please request a new one or sign in again.
      </p>
      <Button render={<Link href="/auth/login" />} nativeButton={false}>
        Back to sign in
      </Button>
    </div>
  )
}
