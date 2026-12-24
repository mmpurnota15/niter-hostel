import Link from 'next/link'
import type { ReactNode } from 'react'
import { Users, BedDouble, UserRoundCog, MessageSquareWarning, ArrowRight, ShieldCheck, CalendarDays, Sparkles, ArrowUpRight, Megaphone, ChartNoAxesCombined } from 'lucide-react'
import { RecentComplaintsTable } from '@/components/dashboard/recent-complaints-table'
import { StaffTable } from '@/components/dashboard/staff-table'
import { StudentsTable } from '@/components/dashboard/students-table'
import { SummaryCards } from '@/components/dashboard/summary-cards'

type DashboardMetrics = { totalStudents: number; totalRooms: number; totalStaff: number; totalComplaints: number }
type DashboardStudent = { student_id: number; university_id: string; full_name: string; email: string; department: string | null; batch: string | null; room_id: number | null }
type RoomOption = { room_id: number; room_number: string; available_beds: number }
type DashboardComplaint = { complaint_id: number; issue_description: string; status: string | null; date_filed: string; students: { full_name: string } | { full_name: string }[] | null; assigned_staff_id: number | null }
type DashboardStaff = { staff_id: number; staff_name: string; staff_code: string; sector: string | null; role: string | null }

function SectionHeading({ icon: Icon, title, subtitle, href }: { icon: typeof Users; title: string; subtitle: string; href?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-[#e8f0f7] text-[#245B86]"><Icon className="size-[18px]" /></span>
        <div><h2 className="text-[15px] font-bold tracking-tight text-[#173B5E]">{title}</h2><p className="mt-0.5 text-xs text-slate-500">{subtitle}</p></div>
      </div>
      {href && <Link href={href} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#245B86] transition hover:bg-[#edf4fa]">View all <ArrowUpRight className="size-3.5" /></Link>}
    </div>
  )
}

function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_6px_26px_rgba(23,59,94,.05)] sm:p-6 lg:p-7 ${className}`}>{children}</section>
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
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#39739d]"><Sparkles className="size-3.5" /> Administration workspace</div>
          <h1 className="text-[30px] font-bold tracking-tight text-[#172b3d] sm:text-[34px]">Warden Dashboard</h1>
          <p className="mt-1.5 text-sm text-slate-500">Your hostel at a glance. Keep residents, rooms and daily operations in order.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d8e5ef] bg-white px-3.5 py-2 text-xs font-semibold text-[#32688f] shadow-sm"><span className="size-2 rounded-full bg-emerald-500" /> Management overview</span>
          <Link href="/dashboard/reports" className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#245B86] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#173B5E]"><ChartNoAxesCombined className="size-4" /> Monthly reports <ArrowUpRight className="size-3.5" /></Link>
        </div>
      </header>

      <section aria-label="Hostel welcome" className="relative isolate overflow-hidden rounded-[26px] bg-[#173B5E] shadow-[0_16px_40px_rgba(23,59,94,.15)]">
        <div className="absolute inset-0 bg-cover bg-center opacity-60" style={{ backgroundImage: "url(https://niter.edu.bd/static/images/public/resources/niter.girls-hostel.4c8af37e8a35.webp?v=1796552321)" }} aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#102B46]/95 via-[#173B5E]/85 to-[#245B86]/55" aria-hidden="true" />
        <div className="absolute -right-12 -top-24 size-72 rounded-full border border-white/10" aria-hidden="true" />
        <div className="absolute -right-2 -top-14 size-52 rounded-full border border-white/10" aria-hidden="true" />
        <div className="relative flex min-h-[205px] flex-col justify-between gap-7 px-6 py-7 sm:min-h-[220px] sm:flex-row sm:items-end sm:px-9 sm:py-8">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#dceaf5]"><ShieldCheck className="size-3.5" /> NITER · Girls Hostel</div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-[38px]">A well-managed hostel<br className="hidden sm:block" /> starts here.</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/75">One workspace for resident records, room allocation, complaints and hostel services.</p>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
            <span className="grid size-10 place-items-center rounded-xl bg-white/15 text-white"><CalendarDays className="size-5" /></span>
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">Workspace</p><p className="mt-0.5 text-sm font-semibold text-white">Warden administration</p></div>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between gap-3">
        <div><h2 className="text-base font-bold tracking-tight text-[#173B5E]">Hostel at a glance</h2><p className="mt-0.5 text-xs text-slate-500">Key numbers across your hostel</p></div>
        <span className="hidden text-[11px] font-medium text-slate-400 sm:block">Select a card to open its records</span>
      </div>
      <SummaryCards metrics={metrics} />

      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <Panel>
          <div className="mb-6 flex items-start justify-between gap-3">
            <div><h2 className="text-[15px] font-bold tracking-tight text-[#183650]">Room occupancy</h2><p className="mt-1 text-xs text-slate-500">A quick look at current bed capacity</p></div>
            <span className="grid size-10 place-items-center rounded-xl bg-[#e8f0f7] text-[#245B86]"><BedDouble className="size-[18px]" /></span>
          </div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="relative mx-auto grid size-36 shrink-0 place-items-center rounded-full sm:mx-0" style={{ background: totalBeds ? `conic-gradient(#245B86 ${occupancy}%, #e7eef4 ${occupancy}% 100%)` : '#e7eef4' }}>
              <div className="grid size-[108px] place-items-center rounded-full bg-white shadow-inner"><div className="text-center"><p className="text-[30px] font-bold tracking-tight text-[#173B5E]">{totalBeds ? `${occupancy}%` : '—'}</p><p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Occupied</p></div></div>
            </div>
            <div className="grid flex-1 grid-cols-2 gap-3">
              <Link href="/dashboard/rooms#room-directory" className="group block rounded-xl bg-[#f4f8fb] p-4 transition-all hover:-translate-y-0.5 hover:bg-[#eaf2f8] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]"><p className="text-2xl font-bold tabular-nums text-[#173B5E]">{occupiedBeds}</p><p className="mt-1 text-xs text-slate-500">Beds occupied</p><p className="mt-2 text-[10px] font-semibold text-[#245B86] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">View rooms ↗</p></Link>
              <Link href="/dashboard/rooms#room-allocation" className="group block rounded-xl bg-[#f4f8fb] p-4 transition-all hover:-translate-y-0.5 hover:bg-[#eaf2f8] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397EAA]"><p className="text-2xl font-bold tabular-nums text-[#6689a7]">{availableBeds}</p><p className="mt-1 text-xs text-slate-500">Beds available</p><p className="mt-2 text-[10px] font-semibold text-[#245B86] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Allocate rooms ↗</p></Link>
              <div className="col-span-2 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500"><span>{metrics.totalRooms} rooms registered</span><Link href="/dashboard/rooms" className="inline-flex items-center gap-1 font-semibold text-[#245B86] hover:underline">Manage rooms <ArrowRight className="size-3.5" /></Link></div>
            </div>
          </div>
          {!totalBeds && <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Add room capacity to see the occupancy summary.</p>}
        </Panel>

        <Panel>
          <div className="mb-6 flex items-start justify-between gap-3">
            <div><h2 className="text-[15px] font-bold tracking-tight text-[#183650]">Complaint status</h2><p className="mt-1 text-xs text-slate-500">Follow up on reported issues</p></div>
            <span className="grid size-10 place-items-center rounded-xl bg-[#f8f1e9] text-[#a46b31]"><MessageSquareWarning className="size-[18px]" /></span>
          </div>
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs"><span className="font-semibold text-[#8b612e]">Open / active</span><span className="font-bold tabular-nums text-[#8b612e]">{unresolved}</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#f3eee8]"><div className="h-full rounded-full bg-[#d69a53] transition-all" style={{ width: complaints.length ? `${(unresolved / complaints.length) * 100}%` : '0%' }} /></div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between text-xs"><span className="font-semibold text-[#32688f]">Resolved</span><span className="font-bold tabular-nums text-[#32688f]">{resolved}</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#e8f0f7]"><div className="h-full rounded-full bg-[#5b88ad] transition-all" style={{ width: complaints.length ? `${(resolved / complaints.length) * 100}%` : '0%' }} /></div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500"><span>{complaints.length} total records</span><Link href="/dashboard/complaints" className="inline-flex items-center gap-1 font-semibold text-[#245B86] hover:underline">View complaints <ArrowRight className="size-3.5" /></Link></div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/dashboard/announcements" className="group flex items-center justify-between gap-4 rounded-2xl border border-[#dce7f0] bg-gradient-to-r from-[#edf4fa] to-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#b9ccdc] hover:shadow-md">
          <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-white text-[#245B86] shadow-sm"><Megaphone className="size-5" /></span><div><p className="text-sm font-bold text-[#183650]">Notice board</p><p className="mt-1 text-xs text-slate-500">Publish updates for students and staff</p></div></div><ArrowUpRight className="size-4 shrink-0 text-[#6e8da8] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
        <Link href="/dashboard/security" className="group flex items-center justify-between gap-4 rounded-2xl border border-[#dce7f0] bg-gradient-to-r from-[#f2f6fa] to-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#b9ccdc] hover:shadow-md">
          <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-white text-[#245B86] shadow-sm"><ShieldCheck className="size-5" /></span><div><p className="text-sm font-bold text-[#183650]">Security records</p><p className="mt-1 text-xs text-slate-500">Review visitor and incident logs</p></div></div><ArrowUpRight className="size-4 shrink-0 text-[#6e8da8] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <Panel><SectionHeading icon={Users} title="Student directory" subtitle="Resident details and room assignments" href="/dashboard/students" /><StudentsTable students={students} roomNumbers={roomNumbers} roomOptions={roomOptions} /></Panel>
      <Panel><SectionHeading icon={UserRoundCog} title="Staff directory" subtitle="Hostel staff and assigned sectors" href="/dashboard/staff" /><StaffTable staff={staff} /></Panel>
      <Panel><SectionHeading icon={MessageSquareWarning} title="Recent complaints" subtitle="Track reported issues and assign staff" href="/dashboard/complaints" /><RecentComplaintsTable complaints={complaints} staff={staff} /></Panel>
    </div>
  )
}
