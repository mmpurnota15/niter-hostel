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

function SectionHeading({ icon: Icon, title, subtitle, tint = 'green' }: { icon: typeof Users; title: string; subtitle: string; tint?: 'green' | 'orange' }) {
  return <div className="mb-5 flex items-center gap-3"><span className={tint === 'green' ? 'rounded-xl bg-[#e8f3eb] p-2.5 text-[#2c6a4c]' : 'rounded-xl bg-[#fff0e7] p-2.5 text-[#a4512f]'}><Icon className="size-5"/></span><div><h2 className="text-base font-bold text-slate-800">{title}</h2><p className="mt-0.5 text-xs text-slate-500">{subtitle}</p></div></div>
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
        <div><p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#42765a]"><Sparkles className="size-3.5"/> Administration overview</p><h1 className="text-[28px] font-semibold tracking-tight text-slate-800 sm:text-[32px]">Warden Dashboard</h1><p className="mt-1.5 text-sm text-slate-500">A clear view of your hostel, its residents and daily operations.</p></div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#d4e5d8] bg-white px-3.5 py-2 text-xs font-semibold text-[#477455] shadow-sm sm:self-auto"><span className="size-2 rounded-full bg-[#4e9a68]"/> Portal overview</div>
      </div>

      <section aria-label="Hostel banner" className="relative isolate min-h-[190px] overflow-hidden rounded-2xl bg-[#18372e] shadow-sm sm:min-h-[215px]">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(https://niter.edu.bd/static/images/public/resources/niter.girls-hostel.4c8af37e8a35.webp?v=1796552321)" }} aria-hidden="true"/><div className="absolute inset-0 bg-gradient-to-r from-[#18372e]/90 via-[#18372e]/70 to-[#18372e]/35" aria-hidden="true"/>
        
        <div className="relative flex min-h-[190px] flex-col justify-center px-7 py-7 text-white sm:min-h-[215px] sm:px-9">
          <div className="mb-4 flex items-center gap-2"><span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6eadb]">NITER • Hostel Management</span><ShieldCheck className="size-4 text-[#c6e3ce]"/></div>
          <h2 className="max-w-xl text-3xl font-semibold leading-tight sm:text-[36px]">NITER Girls Hostel</h2><p className="mt-2 text-base font-medium text-[#d9eadf] sm:text-lg">Safe Stay. Better Tomorrow.</p><p className="mt-3 max-w-lg text-sm leading-6 text-white/70">Manage accommodation, residents, staff and hostel services from one organized workspace.</p>
          <div className="mt-5 flex items-center gap-2 text-xs text-[#c8e2d0]"><CalendarDays className="size-4"/> Warden administration portal</div>
        </div>
      </section>

      <SummaryCards metrics={metrics} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(290px,1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-start justify-between"><div><h2 className="text-base font-bold text-[#234333]">Accommodation Overview</h2><p className="mt-1 text-xs text-[#7b887f]">Room occupancy and available capacity</p></div><span className="rounded-xl bg-[#e8f3eb] p-2 text-[#2c6a4c]"><BedDouble className="size-5"/></span></div>
          <div className="mt-2 flex items-center gap-6">
            <div role="img" aria-label={totalBeds ? `${occupancy}% of hostel beds occupied` : "Room capacity is not available"} className="relative grid size-32 shrink-0 place-items-center rounded-full" style={{ background: totalBeds ? `conic-gradient(#34794f ${occupancy}%, #e2ece3 ${occupancy}% 100%)` : "#e2ece3" }}>
              <div className="grid size-24 place-items-center rounded-full bg-white"><div className="text-center"><p className="text-2xl font-bold tracking-tight text-[#245b3d]">{totalBeds ? `${occupancy}%` : "—"}</p><p className="text-[10px] text-[#718078]">Occupied</p></div></div>
            </div>
            <div className="min-w-0 space-y-3 text-sm">
              <div><p className="font-bold text-[#31523e]">{occupiedBeds} / {totalBeds}</p><p className="text-xs text-slate-500">Beds occupied</p></div>
              <div className="flex items-center gap-2 text-xs text-slate-500"><i className="size-2.5 rounded-full bg-[#34794f]"/> {occupiedBeds} occupied</div>
              <div className="flex items-center gap-2 text-xs text-[#738078]"><i className="size-2.5 rounded-full bg-[#e2ece3]"/> {availableBeds} available</div>
              <p className="text-xs text-[#849087]">{metrics.totalRooms} rooms in hostel</p>{!totalBeds && <p className="text-xs text-[#849087]">Add room capacity to see occupancy.</p>}
            </div>
          </div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start justify-between"><div><h2 className="text-base font-bold text-[#234333]">Complaint Overview</h2><p className="mt-1 text-xs text-[#7b887f]">Reported issues and resolution</p></div><span className="rounded-xl bg-[#fff0e7] p-2 text-[#a4512f]"><MessageSquareWarning className="size-5"/></span></div>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs"><span className="font-medium text-[#916322]">Open / active</span><span className="font-bold tabular-nums text-[#8a5b1c]">{unresolved}</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-[#f2e8d8]"><div className="h-full rounded-full bg-[#d99a3c]" style={{ width: complaints.length ? `${(unresolved / complaints.length) * 100}%` : '0%' }}/></div>
            <div className="flex items-center justify-between text-xs"><span className="font-medium text-[#39704c]">Resolved</span><span className="font-bold tabular-nums text-[#2e6543]">{resolved}</span></div>
            <div className="h-3 overflow-hidden rounded-full bg-[#eaf1e9]"><div className="h-full rounded-full bg-[#5d9b70]" style={{ width: complaints.length ? `${(resolved / complaints.length) * 100}%` : '0%' }}/></div>
            <p className="text-[11px] text-[#849087]">{complaints.length} total complaint records</p>
          </div>
          <Link href="#recent-complaints" className="mt-4 flex items-center justify-between rounded-lg border border-[#e8eee8] px-3.5 py-3 text-xs font-semibold text-[#356747] transition-colors hover:bg-[#f4f8f4]">Review complaint records <ArrowRight className="size-4"/></Link>
        </section>
        <aside className="rounded-xl border border-slate-200 bg-[#edf4ef] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-white p-2.5 text-[#39724e] shadow-sm"><Bell className="size-5"/></span><div><h2 className="text-base font-bold text-[#234333]">Notice Board</h2><p className="text-xs text-[#7b887f]">Keep everyone in the loop</p></div></div>
          <p className="text-sm leading-6 text-[#607866]">Publish hostel announcements and keep both students and staff updated with important information.</p>
          <Link href="/dashboard/announcements" className="mt-5 flex items-center justify-between rounded-xl bg-[#245b3d] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#19492f]">Manage notices <ArrowRight className="size-4"/></Link>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-[#78917d]"><CircleCheck className="size-3.5"/> Notices managed from the portal</div>
        </aside>
        <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading icon={ShieldCheck} title="Quick Access" subtitle="Jump to everyday management tasks"/>
          <div className="space-y-2"><Link href="/dashboard/rooms" className="flex items-center justify-between rounded-xl bg-[#f6f8f5] px-3.5 py-3 text-sm font-medium text-[#42624d] transition-colors hover:bg-[#edf4ee]"><span className="flex items-center gap-2"><BedDouble className="size-4"/> Manage rooms</span><ArrowRight className="size-4"/></Link><Link href="/dashboard/students" className="flex items-center justify-between rounded-xl bg-[#f6f8f5] px-3.5 py-3 text-sm font-medium text-[#42624d] transition-colors hover:bg-[#edf4ee]"><span className="flex items-center gap-2"><Users className="size-4"/> Student directory</span><ArrowRight className="size-4"/></Link><Link href="/dashboard/staff" className="flex items-center justify-between rounded-xl bg-[#f6f8f5] px-3.5 py-3 text-sm font-medium text-[#42624d] transition-colors hover:bg-[#edf4ee]"><span className="flex items-center gap-2"><UserRoundCog className="size-4"/> Staff directory</span><ArrowRight className="size-4"/></Link><Link href="/dashboard/complaints" className="flex items-center justify-between rounded-xl bg-[#f6f8f5] px-3.5 py-3 text-sm font-medium text-[#42624d] transition-colors hover:bg-[#edf4ee]"><span className="flex items-center gap-2"><MessageSquareWarning className="size-4"/> Review complaints</span><ArrowRight className="size-4"/></Link></div>
        </aside>
      </div>

      <section className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><SectionHeading icon={Users} title="Student Directory" subtitle="Resident details and room assignments"/><StudentsTable students={students} roomNumbers={roomNumbers} roomOptions={roomOptions}/></section>
      <section className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><SectionHeading icon={UserRoundCog} title="Staff Directory" subtitle="Hostel staff and assigned sectors"/><StaffTable staff={staff}/></section>
      <section className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><SectionHeading icon={MessageSquareWarning} title="Recent Complaints" subtitle="Track reported issues and assign staff" tint="orange"/><RecentComplaintsTable complaints={complaints} staff={staff}/></section>
    </div>
  )
}
