import type { Metadata } from 'next'

import { SignOutButton } from '@/components/auth/sign-out-button'
import { requireRole } from '@/utils/supabase/require-role'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Staff Portal | NITER Girls Hostel',
  description: 'Staff portal for NITER Girls Hostel.',
}

export default async function StaffPortalPage() {
  await requireRole('staff')

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background px-4 pb-16 text-center">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">Staff Portal</h1>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground text-pretty">
          Staff tools are not available yet. Your sign-in is confirmed.
        </p>
      </div>
      <div className="w-48">
        <SignOutButton />
      </div>
    </main>
  )
}
