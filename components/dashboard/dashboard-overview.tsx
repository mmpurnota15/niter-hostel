import { Building2, Bell, CircleCheck, ShieldCheck, Users, BedDouble, UserRoundCog, MessageSquareWarning } from 'lucide-react'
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
  const occupiedBeds = students.filter((student) => student.room_id !== null).length
  const availableBeds = roomOptions.reduce((sum, room) => sum + room.available_beds, 0)
  const totalBeds = occupiedBeds + availableBeds
  const occupancy = totalBeds ? Math.round((occupiedBeds / totalBeds) * 100) : 0
  const unresolved = complaints.filter((item) => item.status?.toLowerCase() !== 'resolved').length
  const resolved = complaints.length - unresolved

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Hostel administration</p>
          <h1 className="text-3xl font-bold tracking-tight text-[#123f34]">Warden Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your hostel at a glance — residents, rooms, staff and daily activity.</p></div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#c9dfd0] bg-[#e7f3e9] px-3 py-2 text-xs font-semibold text-[#24563f]"><CircleCheck className="size-4"/> Portal overview</div>
      </div>

      <section aria-label="Hostel banner" className="relative isolate min-h-[190px] overflow-hidden rounded-2xl bg-[#123f34] shadow-md sm:min-h-[220px]">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,43,32,.96)_0%,rgba(15,63,49,.78)_52%,rgba(15,63,49,.25)_100%)]"/>
        <div className="absolute -right-8 -top-16 text-white/10"><Building2 className="size-[330px]"/></div>
        <div className="relative flex min-h-[190px] flex-col justify-center px-7 py-8 text-white sm:min-h-[220px] sm:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c5e7d2]">NITER • Hostel Management System</p>
          <h2 className="mt-3 max-w-xl font-serif text-3xl font-bold leading-tight sm:text-4xl">NITER Girls Hostel</h2>
          <p className="mt-2 text-lg text-white/85">Safe Stay. Better Tomorrow.</p>
          <p className="mt-4 max-w-lg text-sm text-white/70">A unified space to manage residents, accommodation, staff and hostel services.</p>
        </div>
      </section>

      <SummaryCards metrics={metrics} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold">Room Occupancy</h2><p className="text-sm text-muted-foreground">Current room allocation overview</p></div><BedDouble className="size-5 text-primary"/></div>
          <div className="flex items-end justify-between gap-4"><div><p className="text-4xl font-bold text-primary">{occupancy}%</p><p className="mt-1 text-sm text-muted-foreground">{occupiedBeds} occupied · {availableBeds} available beds</p></div><div className="text-right text-xs text-muted-foreground">{metrics.totalRooms} total rooms</div></div>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#e5ece5]"><div className="h-full rounded-full bg-[#32835b] transition-all" style={{width: occupancy + '%'}}/></div>
        </section>
        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold">Complaint Status</h2><p className="text-sm text-muted-foreground">Current reported issues</p></div><MessageSquareWarning className="size-5 text-primary"/></div>
          <div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-[#fff3df] p-4"><p className="text-xs font-medium text-[#8b5b16]">Pending / active</p><p className="mt-1 text-2xl font-bold text-[#8b5b16]">{unresolved}</p></div><div className="rounded-xl bg-[#e4f2e8] p-4"><p className="text-xs font-medium text-[#286344]">Resolved</p><p className="mt-1 text-2xl font-bold text-[#286344]">{resolved}</p></div></div>
        </section>
      </div>

      <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-[#e4f2e8] p-2 text-primary"><Users className="size-5"/></span><div><h2 className="text-lg font-bold">Recent Students</h2><p className="text-sm text-muted-foreground">Student directory and room assignments</p></div></div><StudentsTable students={students} roomNumbers={roomNumbers} roomOptions={roomOptions} /></section>
      <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-[#e4f2e8] p-2 text-primary"><UserRoundCog className="size-5"/></span><div><h2 className="text-lg font-bold">Staff Directory</h2><p className="text-sm text-muted-foreground">Hostel staff and assigned sectors</p></div></div><StaffTable staff={staff} /></section>
      <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-[#fff0e8] p-2 text-[#a34d2c]"><MessageSquareWarning className="size-5"/></span><div><h2 className="text-lg font-bold">Recent Complaints</h2><p className="text-sm text-muted-foreground">Track and assign resident concerns</p></div></div><RecentComplaintsTable complaints={complaints} staff={staff} /></section>
      <aside className="flex items-start gap-4 rounded-2xl border border-[#d4e4d7] bg-[#edf5ee] p-5 text-[#244c38]"><Bell className="mt-1 size-5 shrink-0"/><div><h2 className="font-bold">Notice Board</h2><p className="mt-1 text-sm text-[#55725e]">Keep residents and hostel staff informed. Manage published notices from the Notice Board section.</p><a href="/dashboard/announcements" className="mt-3 inline-flex text-sm font-semibold underline underline-offset-4">Open Notice Board</a></div></aside>
    </div>
  )
}