import Link from 'next/link'
import { BedDouble, MessageSquareWarning, Users, UserRoundCog, ArrowUpRight, type LucideIcon } from 'lucide-react'

type Stat = { label: string; value: number; icon: LucideIcon; color: string; wash: string; href: string; note: string }

export function SummaryCards({ metrics }: { metrics: { totalStudents: number; totalRooms: number; totalStaff: number; totalComplaints: number } }) {
  const stats: Stat[] = [
    { label: 'Registered Students', value: metrics.totalStudents, icon: Users, color: '#245B86', wash: '#E8F0F7', href: '/dashboard/students', note: 'Resident directory' },
    { label: 'Hostel Rooms', value: metrics.totalRooms, icon: BedDouble, color: '#3f7199', wash: '#edf3f8', href: '/dashboard/rooms', note: 'Room allocation' },
    { label: 'Hostel Staff', value: metrics.totalStaff, icon: UserRoundCog, color: '#587f9f', wash: '#edf3f8', href: '/dashboard/staff', note: 'Team & sectors' },
    { label: 'Active Complaints', value: metrics.totalComplaints, icon: MessageSquareWarning, color: '#a0524b', wash: '#f8ecea', href: '/dashboard/complaints', note: 'Needs attention' },
  ]
  return (
    <section aria-label="Hostel totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, color, wash, href, note }) => (
        <Link key={label} href={href} className="group relative block overflow-hidden rounded-2xl border border-[#dce6ef] bg-white p-5 shadow-[0_5px_20px_rgba(23,59,94,.045)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a9c2d7] hover:shadow-[0_14px_30px_rgba(23,59,94,.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: color }} />
          <div className="flex items-start justify-between pt-1">
            <div><p className="text-[13px] font-semibold text-slate-500">{label}</p><p className="mt-2 text-[32px] font-bold tracking-tight text-[#183650] tabular-nums">{value}</p></div>
            <span className="flex size-12 items-center justify-center rounded-xl" style={{ backgroundColor: wash, color }}><Icon className="size-6" /></span>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-[#edf2f6] pt-3.5"><span className="text-xs font-medium text-slate-500">{note}</span><ArrowUpRight className="size-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></div>
          
        </Link>
      ))}
    </section>
  )
}
