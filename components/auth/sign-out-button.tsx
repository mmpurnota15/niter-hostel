'use client'

import { LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { createClient } from '@/utils/supabase/client'

export function SignOutButton() {
  const router = useRouter()

  async function handleSignOut() {
    try {
      await createClient().auth.signOut()
    } finally {
      router.replace('/login')
      router.refresh()
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <LogOut aria-hidden="true" className="size-4 shrink-0" />
      Sign out
    </button>
  )
}
