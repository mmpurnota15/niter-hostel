import { Building2, ShieldCheck } from 'lucide-react'
import { RecentComplaintsTable } from '@/components/dashboard/recent-complaints-table'
import { StaffTable } from '@/components/dashboard/staff-table'
import { StudentsTable } from '@/components/dashboard/students-table'
import { SummaryCards } from '@/components/dashboard/summary-cards'

type DashboardMetrics = { totalStudents: number; totalRooms: number; totalStaff: number; totalComplaints: number }
type DashboardStudent = { student_id: number; university_id: string; full_name: string; email: string; department: string | null; batch: string | null; room_id: number | null }
type RoomOption = { room_id: number; room_number: string; available_beds: number }
type DashboardComplaint = { complaint_id: number; issue_description: string; status: string | null; date_filed: string; students: { full_name: string } | { full_name: string }[] | null; assigned_staff_id: number | null }
type DashboardStaff = { staff_id: number; staff_name: string; staff_code: string; sector: string | null; role: string | null }

export function DashboardOverview({ metrics, students, roomNumbers, roomOptions, complaints, staff }: {
  metrics: DashboardMetrics; students: DashboardStudent[]; roomNumbers: Record<string, string>
  roomOptions: RoomOption[]; complaints: DashboardComplaint[]; staff: DashboardStaff[]
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#123f34]">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Welcome back, Warden! Here’s your hostel overview.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs font-medium text-primary">
          <ShieldCheck className="size-4" /> Hostel Management
        </div>
      </div>

      <section aria-label="NITER Girls Hostel" className="relative isolate flex min-h-[150px] items-center overflow-hidden rounded-2xl border bg-gradient-to-r from-[#dcefe3] via-[#eaf1e9] to-[#c7d9c8] px-6 py-7 shadow-sm sm:min-h-[170px] sm:px-10">
        <div className="absolute -right-8 -top-12 opacity-[0.12]"><Building2 className="size-64 text-[#123f34]" /></div>
        <div className="relative max-w-xl">
          <p className="font-serif text-3xl font-bold tracking-tight text-[#123f34] sm:text-4xl">NITER Girls Hostel</p>
          <p className="mt-2 text-lg font-medium text-[#234c3e] sm:text-xl">Safe Stay. Better Tomorrow.</p>
          <div className="mt-4 h-1 w-24 rounded-full bg-[#123f34]" />
        </div>
      </section>

      <SummaryCards metrics={metrics} />
      <StudentsTable students={students} roomNumbers={roomNumbers} roomOptions={roomOptions} />
      <StaffTable staff={staff} />
      <RecentComplaintsTable complaints={complaints} staff={staff} />
    </div>
  )
}
