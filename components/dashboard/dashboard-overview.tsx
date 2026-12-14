import { RecentComplaintsTable } from '@/components/dashboard/recent-complaints-table'
import { StudentsTable } from '@/components/dashboard/students-table'
import { SummaryCards } from '@/components/dashboard/summary-cards'

type DashboardMetrics = {
  totalStudents: number
  totalRooms: number
  availableRooms: number
  pendingComplaints: number
}

type DashboardStudent = {
  student_id: number
  university_id: string
  full_name: string
  email: string
  department: string | null
  batch: string | null
  room_id: number | null
}

type DashboardComplaint = {
  complaint_id: number
  issue_description: string
  status: string | null
  date_filed: string
  students: { full_name: string } | { full_name: string }[] | null
  assigned_staff_id: number | null
}

export function DashboardOverview({
  metrics,
  students,
  complaints,
  staff,
}: {
  metrics: DashboardMetrics
  students: DashboardStudent[]
  complaints: DashboardComplaint[]
  staff: { staff_id: number; staff_name: string; staff_code: string; sector: string | null; role: string | null }[]
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">Warden Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Live residents, room availability and complaint activity.
        </p>
      </div>

      <SummaryCards metrics={metrics} />

      <StudentsTable students={students} />
      <RecentComplaintsTable complaints={complaints} staff={staff} />
    </div>
  )
}
