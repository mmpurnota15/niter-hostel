import Link from 'next/link'
import { Building2, Bell, CircleCheck, Users, BedDouble, UserRoundCog, MessageSquareWarning, ArrowRight, ShieldCheck, CalendarDays, Sparkles } from 'lucide-react'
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
  return <div className="mb-5 flex items-center gap-3"><span className={tint === 'green' ? 'rounded-xl bg-[#e8f3eb] p-2.5 text-[#2c6a4c]' : 'rounded-xl bg-[#fff0e7] p-2.5 text-[#a4512f]'}><Icon className="size-5"/></span><div><h2 className="text-base font-bold text-[#234333]">{title}</h2><p className="mt-0.5 text-xs text-[#7b887f]">{subtitle}</p></div></div>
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
    <div className="space-y-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#5b8a6b]"><Sparkles className="size-3.5"/> Administration overview</p><h1 className="text-3xl font-bold tracking-tight text-[#183c2c] sm:text-[34px]">Warden Dashboard</h1><p className="mt-1.5 text-sm text-[#7b887f]">A clear view of your hostel, its residents and daily operations.</p></div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#d4e5d8] bg-white px-3.5 py-2 text-xs font-semibold text-[#477455] shadow-sm sm:self-auto"><span className="size-2 rounded-full bg-[#4e9a68]"/> Portal overview</div>
      </div>

      <section aria-label="Hostel banner" className="relative isolate min-h-[220px] overflow-hidden rounded-[26px] bg-[#123c2c] shadow-[0_14px_35px_rgba(19,60,43,.16)] sm:min-h-[250px]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_15%,rgba(140,190,145,.35),transparent_35%),linear-gradient(110deg,#123c2c_0%,#20563d_58%,#376e4d_100%)]"/>
        <div className="absolute -right-14 -top-24 size-[360px] rounded-full border border-white/10"/><div className="absolute -right-2 -top-12 size-[260px] rounded-full border border-white/10"/><div className="absolute right-10 top-10 hidden rotate-6 text-white/[0.08] sm:block"><Building2 className="size-56"/></div>
        <div className="relative flex min-h-[220px] flex-col justify-center px-7 py-8 text-white sm:min-h-[250px] sm:px-10">
          <div className="mb-4 flex items-center gap-2"><span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6eadb]">NITER • Hostel Management</span><ShieldCheck className="size-4 text-[#c6e3ce]"/></div>
          <h2 className="max-w-xl font-serif text-3xl font-bold leading-tight sm:text-[42px]">NITER Girls Hostel</h2><p className="mt-2 text-base font-medium text-[#d9eadf] sm:text-lg">Safe Stay. Better Tomorrow.</p><p className="mt-3 max-w-lg text-sm leading-6 text-white/70">Manage accommodation, residents, staff and hostel services from one organized workspace.</p>
          <div className="mt-5 flex items-center gap-2 text-xs text-[#c8e2d0]"><CalendarDays className="size-4"/> Warden administration portal</div>
        </div>
      </section>

      <SummaryCards metrics={metrics} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(290px,1fr)]">
        <section className="rounded-2xl border border-[#e5eae4] bg-white p-5 shadow-[0_4px_18px_rgba(24,55,39,.04)] sm:p-6">
          <div className="mb-6 flex items-start justify-between"><div><h2 className="text-base font-bold text-[#234333]">Accommodation Overview</h2><p className="mt-1 text-xs text-[#7b887f]">Room occupancy and available capacity</p></div><span className="rounded-xl bg-[#e8f3eb] p-2 text-[#2c6a4c]"><BedDouble className="size-5"/></span></div>
          <div className="flex items-end justify-between gap-4"><div><p className="text-4xl font-bold tracking-tight text-[#245b3d]">{occupancy}<span className="text-xl">%</span></p><p className="mt-1 text-sm text-[#718078]">Occupancy rate</p></div><div className="text-right"><p className="text-sm font-semibold text-[#31523e]">{occupiedBeds} / {totalBeds}</p><p className="text-xs text-[#849087]">Beds occupied</p></div></div>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#edf1ec]"><div className="h-full rounded-full bg-gradient-to-r from-[#4b9366] to-[#246344] transition-all" style={{width: occupancy + '%'}}/></div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#738078]"><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-[#34794f]"/> {occupiedBeds} occupied</span><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-[#d8e5d9]"/> {availableBeds} available</span><span>{metrics.totalRooms} rooms in hostel</span></div>
        </section>
        <section className="rounded-2xl border border-[#e5eae4] bg-white p-5 shadow-[0_4px_18px_rgba(24,55,39,.04)] sm:p-6">
          <div className="mb-5 flex items-start justify-between"><div><h2 className="text-base font-bold text-[#234333]">Complaint Overview</h2><p className="mt-1 text-xs text-[#7b887f]">Reported issues and resolution</p></div><span className="rounded-xl bg-[#fff0e7] p-2 text-[#a4512f]"><MessageSquareWarning className="size-5"/></span></div>
          <div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-[#fff4e4] p-4"><p className="text-xs font-medium text-[#916322]">Open / active</p><p className="mt-2 text-3xl font-bold text-[#8a5b1c]">{unresolved}</p><p className="mt-1 text-[11px] text-[#a07b48]">Needs follow-up</p></div><div className="rounded-xl bg-[#eaf4ec] p-4"><p className="text-xs font-medium text-[#39704c]">Resolved</p><p className="mt-2 text-3xl font-bold text-[#2e6543]">{resolved}</p><p className="mt-1 text-[11px] text-[#6c9278]">Completed records</p></div></div>
          <Link href="#recent-complaints" className="mt-4 flex items-center justify-between rounded-lg border border-[#e8eee8] px-3.5 py-3 text-xs font-semibold text-[#356747] transition-colors hover:bg-[#f4f8f4]">Review complaint records <ArrowRight className="size-4"/></Link>
        </section>
        <aside className="rounded-2xl border border-[#dce8de] bg-gradient-to-br from-[#f0f7f1] to-[#e8f2e9] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-white p-2.5 text-[#39724e] shadow-sm"><Bell className="size-5"/></span><div><h2 className="text-base font-bold text-[#234333]">Notice Board</h2><p className="text-xs text-[#7b887f]">Keep everyone in the loop</p></div></div>
          <p className="text-sm leading-6 text-[#607866]">Publish hostel announcements and keep both students and staff updated with important information.</p>
          <Link href="/dashboard/announcements" className="mt-5 flex items-center justify-between rounded-xl bg-[#245b3d] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#19492f]">Manage notices <ArrowRight className="size-4"/></Link>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-[#78917d]"><CircleCheck className="size-3.5"/> Notices managed from the portal</div>
        </aside>
        <aside className="rounded-2xl border border-[#e5eae4] bg-white p-5 shadow-[0_4px_18px_rgba(24,55,39,.04)] sm:p-6">
          <SectionHeading icon={ShieldCheck} title="Quick Access" subtitle="Jump to everyday management tasks"/>
          <div className="space-y-2"><Link href="/dashboard/rooms" className="flex items-center justify-between rounded-xl bg-[#f6f8f5] px-3.5 py-3 text-sm font-medium text-[#42624d] hover:bg-[#edf4ee]"><span className="flex items-center gap-2"><BedDouble className="size-4"/> Manage rooms</span><ArrowRight className="size-4"/></Link><Link href="/dashboard/announcements" className="flex items-center justify-between rounded-xl bg-[#f6f8f5] px-3.5 py-3 text-sm font-medium text-[#42624d] hover:bg-[#edf4ee]"><span className="flex items-center gap-2"><Bell className="size-4"/> Publish notice</span><ArrowRight className="size-4"/></Link></div>
        </aside>
      </div>

      <section id="active-students" className="scroll-mt-6 rounded-2xl border border-[#e5eae4] bg-white p-5 shadow-[0_4px_18px_rgba(24,55,39,.04)] sm:p-6"><SectionHeading icon={Users} title="Student Directory" subtitle="Resident details and room assignments"/><StudentsTable students={students} roomNumbers={roomNumbers} roomOptions={roomOptions}/></section>
      <section id="staff-directory" className="scroll-mt-6 rounded-2xl border border-[#e5eae4] bg-white p-5 shadow-[0_4px_18px_rgba(24,55,39,.04)] sm:p-6"><SectionHeading icon={UserRoundCog} title="Staff Directory" subtitle="Hostel staff and assigned sectors"/><StaffTable staff={staff}/></section>
      <section id="recent-complaints" className="scroll-mt-6 rounded-2xl border border-[#e5eae4] bg-white p-5 shadow-[0_4px_18px_rgba(24,55,39,.04)] sm:p-6"><SectionHeading icon={MessageSquareWarning} title="Recent Complaints" subtitle="Track reported issues and assign staff" tint="orange"/><RecentComplaintsTable complaints={complaints} staff={staff}/></section>
    </div>
  )
}
