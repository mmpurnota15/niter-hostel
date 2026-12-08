import { RecentComplaintsTable } from '@/components/dashboard/recent-complaints-table'
import { RecentVisitorLogs } from '@/components/dashboard/recent-visitor-logs'
import { StudentsTable } from '@/components/dashboard/students-table'
import { SummaryCards } from '@/components/dashboard/summary-cards'

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">Warden Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Residents, rent, meals, complaints and visitors at a glance.
        </p>
      </div>

      <SummaryCards />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <StudentsTable />
        <RecentVisitorLogs />
      </div>

      <RecentComplaintsTable />
    </div>
  )
}
