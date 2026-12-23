import Link from 'next/link'
import { BedDouble, MessageSquareWarning, Users, UserRoundCog, ArrowUpRight, type LucideIcon } from 'lucide-react'

type Stat = { label: string; value: number; icon: LucideIcon; color: string; wash: string; href: string; note: string }

export function SummaryCards({ metrics }: { metrics: { totalStudents: number; totalRooms: number; totalStaff: number; totalComplaints: number } }) {
  const stats: Stat[] = [
    { label: 'Registered Students', value: metrics.totalStudents, icon: Users, color: '#527c68', wash: '#e8f0eb', href: '/dashboard/students', note: 'Resident directory' },
    { label: 'Hostel Rooms', value: metrics.totalRooms, icon: BedDouble, color: '#527c75', wash: '#e8f0eb', href: '/dashboard/rooms', note: 'Room allocation' },
    { label: 'Hostel Staff', value: metrics.totalStaff, icon: UserRoundCog, color: '#527c75', wash: '#e8f0eb', href: '/dashboard/staff', note: 'Team & sectors' },
    { label: 'Active Complaints', value: metrics.totalComplaints, icon: MessageSquareWarning, color: '#9a6a42', wash: '#f7f0e6', href: '/dashboard/complaints', note: 'Needs attention' },
  ]
  return (
    <section aria-label="Hostel totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, color, wash, href, note }) => (
        <Link key={label} href={href} className="group relative block overflow-hidden rounded-2xl border border-[#e1e9e3] bg-white p-5 shadow-[0_2px_10px_rgba(28,55,45,0.035)] transition-colors duration-150 hover:border-[#cbd8df] hover:bg-slate-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: color }} />
          <div className="flex items-start justify-between pt-1">
            <div><p className="text-[13px] font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-semibold tracking-tight text-slate-800 tabular-nums">{value}</p></div>
            <span className="flex size-12 items-center justify-center rounded-xl" style={{ backgroundColor: wash, color }}><Icon className="size-6" /></span>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5"><span className="text-xs text-slate-500">{note}</span><ArrowUpRight className="size-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></div>
          
        </Link>
      ))}
    </section>
  )
}
