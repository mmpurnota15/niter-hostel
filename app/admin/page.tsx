import type { Metadata } from 'next'

import { DashboardOverview } from '@/components/dashboard/dashboard-overview'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'

export const metadata: Metadata = {
  title: 'Warden Dashboard | NITER Girls Hostel',
  description: 'Warden overview of residents, rent, meals, complaints and visitor logs.',
}

export default function AdminDashboardPage() {
  return (
    <DashboardShell>
      <DashboardOverview />
    </DashboardShell>
  )
}
