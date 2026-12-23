import Link from 'next/link'
import { Bell, CircleCheck, Users, BedDouble, UserRoundCog, MessageSquareWarning, ArrowRight, ShieldCheck, CalendarDays, Sparkles } from 'lucide-react'
import { RecentComplaintsTable } from '@/components/dashboard/recent-complaints-table'
import { StaffTable } from '@/components/dashboard/staff-table'
import { StudentsTable } from '@/components/dashboard/students-table'
import { SummaryCards } from '@/components/dashboard/summary-cards'

type DashboardMetrics = { totalStudents: number; totalRooms: number; totalStaff: number; totalComplaints: number }
type DashboardStudent = { student_id: number; university_id: string; full_name: string; email: string; department: string | null; batch: string | null; room_id: number | null }
type RoomOption = { room_id: number; room_number: string; available_beds: number }
type DashboardComplaint = { complaint_id: number; issue_description: string; status: string | null; date_filed: string; students: { full_name: string } | { full_name: string }[] | null; assigned_staff_id: number | null }
type DashboardStaff = { staff_id: number; staff_name: string; staff_code: string; sector: string | null; role: string | null }

function SectionHeading({ icon: Icon, title, subtitle, tint = 'blue' }: { icon: typeof Users; title: string; subtitle: string; tint?: 'blue' | 'orange' }) {
  return <div className="mb-5 flex items-center gap-3"><span className={tint === 'blue' ? 'rounded-xl bg-[#e8f0f6] p-2.5 text-[#1b4c73]' : 'rounded-xl bg-[#fff0e7] p-2.5 text-[#a4512f]'}><Icon className="size-5"/></span><div><h2 className="text-base font-bold text-slate-800">{title}</h2><p className="mt-0.5 text-xs text-slate-500">{subtitle}</p></div></div>
}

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
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#426987]"><Sparkles className="size-3.5"/> Administration overview</p><h1 className="text-[28px] font-semibold tracking-tight text-slate-800 sm:text-[32px]">Warden Dashboard</h1><p className="mt-1.5 text-sm text-slate-500">A clear view of your hostel, its residents and daily operations.</p></div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#d9e6ef] bg-white px-3.5 py-2 text-xs font-semibold text-[#426987] shadow-sm sm:self-auto"><span className="size-2 rounded-full bg-[#527c9d]"/> Portal overview</div>
      </div>

      <section aria-label="Hostel banner" className="relative isolate min-h-[190px] overflow-hidden rounded-2xl bg-[#203e59] shadow-[0_8px_24px_rgba(28,55,75,0.10)] sm:min-h-[215px]">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(https://niter.edu.bd/static/images/public/resources/niter.girls-hostel.4c8af37e8a35.webp?v=1796552321)" }} aria-hidden="true"/><div className="absolute inset-0 bg-gradient-to-r from-[#203e59]/82 via-[#203e59]/58 to-[#203e59]/18" aria-hidden="true"/>
        
        <div className="relative flex min-h-[190px] flex-col justify-center px-7 py-7 text-white sm:min-h-[215px] sm:px-9">
          <div className="mb-4 flex items-center gap-2"><span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#e0eee7]">NITER • Hostel Management</span><ShieldCheck className="size-4 text-[#c9dfd2]"/></div>
          <h2 className="max-w-xl text-3xl font-semibold leading-tight sm:text-[36px]">NITER Girls Hostel</h2><p className="mt-2 text-base font-medium text-[#e2eee7] sm:text-lg">Safe Stay. Better Tomorrow.</p><p className="mt-3 max-w-lg text-sm leading-6 text-white/70">Manage accommodation, residents, staff and hostel services from one organized workspace.</p>
          <div className="mt-5 flex items-center gap-2 text-xs text-[#d7e8dd]"><CalendarDays className="size-4"/> Warden administration portal</div>
        </div>
      </section>

      <SummaryCards metrics={metrics} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(290px,1fr)]">
        <section className="rounded-2xl border border-[#e0e7e8] bg-white p-5 shadow-[0_2px_10px_rgba(28,55,75,0.035)] sm:p-6">
          <div className="mb-6 flex items-start justify-between"><div><h2 className="text-base font-bold text-[#234761]">Accommodation Overview</h2><p className="mt-1 text-xs text-[#718295]">Room occupancy and available capacity</p></div><span className="rounded-xl bg-[#e8f0f6] p-2 text-[#1b4c73]"><BedDouble className="size-5"/></span></div>
          <div className="mt-2 flex items-center gap-6">
            <div role="img" aria-label={totalBeds ? `${occupancy}% of hostel beds occupied` : "Room capacity is not available"} className="relative grid size-32 shrink-0 place-items-center rounded-full" style={{ background: totalBeds ? `conic-gradient(#426f91 ${occupancy}%, #e4edf4 ${occupancy}% 100%)` : "#e4edf4" }}>
              <div className="grid size-24 place-items-center rounded-full bg-white"><div className="text-center"><p className="text-2xl font-bold tracking-tight text-[#1b4c73]">{totalBeds ? `${occupancy}%` : "—"}</p><p className="text-[10px] text-[#718295]">Occupied</p></div></div>
            </div>
            <div className="min-w-0 space-y-3 text-sm">
              <div><p className="font-bold text-[#31523e]">{occupiedBeds} / {totalBeds}</p><p className="text-xs text-slate-500">Beds occupied</p></div>
              <div className="flex items-center gap-2 text-xs text-slate-500"><i className="size-2.5 rounded-full bg-[#426f91]"/> {occupiedBeds} occupied</div>
              <div className="flex items-center gap-2 text-xs text-[#718295]"><i className="size-2.5 rounded-full bg-[#e4edf4]"/> {availableBeds} available</div>
              <p className="text-xs text-[#8794a2]">{metrics.totalRooms} rooms in hostel</p>{!totalBeds && <p className="text-xs text-[#8794a2]">Add room capacity to see occupancy.</p>}
            </div>
          </div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start justify-between"><div><h2 className="text-base font-bold text-[#234761]">Complaint Overview</h2><p className="mt-1 text-xs text-[#718295]">Reported issues and resolution</p></div><span className="rounded-xl bg-[#fff0e7] p-2 text-[#a4512f]"><MessageSquareWarning className="size-5"/></span></div>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs"><span className="font-medium text-[#916322]">Open / active</span><span className="font-bold tabular-nums text-[#8a5b1c]">{unresolved}</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-[#f2e8d8]"><div className="h-full rounded-full bg-[#d99a3c]" style={{ width: complaints.length ? `${(unresolved / complaints.length) * 100}%` : '0%' }}/></div>
            <div className="flex items-center justify-between text-xs"><span className="font-medium text-[#3e6c8d]">Resolved</span><span className="font-bold tabular-nums text-[#315f80]">{resolved}</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-[#eaf0f5]"><div className="h-full rounded-full bg-[#6f9a83]" style={{ width: complaints.length ? `${(resolved / complaints.length) * 100}%` : '0%' }}/></div>
            <p className="text-[11px] text-[#8794a2]">{complaints.length} total complaint records</p>
          </div>
          <Link href="#recent-complaints" className="mt-4 flex items-center justify-between rounded-lg border border-[#e4ebf1] px-3.5 py-3 text-xs font-semibold text-[#315f80] transition-colors hover:bg-[#f2f6f9]">Review complaint records <ArrowRight className="size-4"/></Link>
        </section>
        <aside className="rounded-xl border border-slate-200 bg-[#eaf1ec] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-white p-2.5 text-[#3e6c8d] shadow-sm"><Bell className="size-5"/></span><div><h2 className="text-base font-bold text-[#234761]">Notice Board</h2><p className="text-xs text-[#718295]">Keep everyone in the loop</p></div></div>
          <p className="text-sm leading-6 text-[#617587]">Publish hostel announcements and keep both students and staff updated with important information.</p>
          <Link href="/dashboard/announcements" className="mt-5 flex items-center justify-between rounded-xl bg-[#315f80] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#274e6a]">Manage notices <ArrowRight className="size-4"/></Link>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-[#71879a]"><CircleCheck className="size-3.5"/> Notices managed from the portal</div>
        </aside>
      </div>

      <section className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><SectionHeading icon={Users} title="Student Directory" subtitle="Resident details and room assignments"/><StudentsTable students={students} roomNumbers={roomNumbers} roomOptions={roomOptions}/></section>
      <section className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><SectionHeading icon={UserRoundCog} title="Staff Directory" subtitle="Hostel staff and assigned sectors"/><StaffTable staff={staff}/></section>
      <section className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><SectionHeading icon={MessageSquareWarning} title="Recent Complaints" subtitle="Track reported issues and assign staff" tint="orange"/><RecentComplaintsTable complaints={complaints} staff={staff}/></section>
    </div>
  )
}
