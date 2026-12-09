import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { DashboardOverview } from '@/components/dashboard/dashboard-overview'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { getSupabaseConfig } from '@/utils/supabase/config'
import { createClient } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Warden Dashboard | NITER Girls Hostel',
  description: 'Warden overview of residents, rent, meals, complaints and visitor logs.',
}

export default async function DashboardPage() {
  if (!getSupabaseConfig()) {
    redirect('/login')
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <DashboardShell>
      <DashboardOverview />
    </DashboardShell>
  )
}
