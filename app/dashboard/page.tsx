import type { Metadata } from 'next'

import { DashboardOverview } from '@/components/dashboard/dashboard-overview'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/utils/supabase/require-role'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Warden Dashboard | NITER Girls Hostel',
  description: 'Warden overview of residents, rent, meals, complaints and visitor logs.',
}

export default async function DashboardPage() {
  await requireRole('admin')

  return (
    <DashboardShell>
      <DashboardOverview />
    </DashboardShell>
  )
}
