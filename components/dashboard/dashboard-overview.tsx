import { RecentComplaintsTable } from '@/components/dashboard/recent-complaints-table'
import { StaffTable } from '@/components/dashboard/staff-table'
import { StudentsTable } from '@/components/dashboard/students-table'
import { SummaryCards } from '@/components/dashboard/summary-cards'

type DashboardMetrics = {
  totalStudents: number
  totalRooms: number
  totalStaff: number
  totalComplaints: number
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

type RoomOption = { room_id: number; room_number: string; available_beds: number }

type DashboardComplaint = {
  complaint_id: number
  issue_description: string
  status: string | null
  date_filed: string
  students: { full_name: string } | { full_name: string }[] | null
  assigned_staff_id: number | null
}

type DashboardStaff = {
  staff_id: number
  staff_name: string
  staff_code: string
  sector: string | null
  role: string | null
}

export function DashboardOverview({
  metrics,
  students,
  roomNumbers,
  roomOptions,
  complaints,
  staff,
}: {
  metrics: DashboardMetrics
  students: DashboardStudent[]
  roomNumbers: Record<string, string>
  roomOptions: RoomOption[]
  complaints: DashboardComplaint[]
  staff: DashboardStaff[]
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">Warden Dashboard</h1>
        <p className="text-sm text-muted-foreground">A quick overview of hostel records and activity.</p>
      </div>

      <SummaryCards metrics={metrics} />

      <StudentsTable students={students} roomNumbers={roomNumbers} roomOptions={roomOptions} />
      <StaffTable staff={staff} />
      <RecentComplaintsTable complaints={complaints} staff={staff} />
    </div>
  )
}
