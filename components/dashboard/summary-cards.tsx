import Link from 'next/link'
import { BedDouble, MessageSquareWarning, Users, UserRoundCog, ArrowUpRight, type LucideIcon } from 'lucide-react'

type Stat = { label: string; value: number; icon: LucideIcon; color: string; wash: string; href: string; note: string }

export function SummaryCards({ metrics }: { metrics: { totalStudents: number; totalRooms: number; totalStaff: number; totalComplaints: number } }) {
  const stats: Stat[] = [
    { label: 'Registered Students', value: metrics.totalStudents, icon: Users, color: '#28664b', wash: '#e5f3e9', href: '/dashboard/students', note: 'Resident directory' },
    { label: 'Hostel Rooms', value: metrics.totalRooms, icon: BedDouble, color: '#3267a5', wash: '#e8f0fc', href: '/dashboard/rooms', note: 'Room allocation' },
    { label: 'Hostel Staff', value: metrics.totalStaff, icon: UserRoundCog, color: '#8a5a20', wash: '#fff1d9', href: '/dashboard/staff', note: 'Team & sectors' },
    { label: 'Active Complaints', value: metrics.totalComplaints, icon: MessageSquareWarning, color: '#a3423d', wash: '#ffebe7', href: '/dashboard/complaints', note: 'Needs attention' },
  ]
  return (
    <section aria-label="Hostel totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, color, wash, href, note }) => (
        <Link key={label} href={href} className="group relative block overflow-hidden rounded-[22px] border border-[#e5e9e3] bg-white p-5 shadow-[0_5px_22px_rgba(24,55,39,.055)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(24,55,39,.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <div className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: color }} />
          <div className="flex items-start justify-between pt-1">
            <div><p className="text-[13px] font-medium text-[#738078]">{label}</p><p className="mt-2 text-4xl font-bold tracking-tight text-[#183c2c] tabular-nums">{value}</p></div>
            <span className="flex size-12 items-center justify-center rounded-2xl shadow-sm transition-transform duration-200 group-hover:scale-105" style={{ backgroundColor: wash, color }}><Icon className="size-6" /></span>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-[#f0f2ee] pt-3.5"><span className="text-xs text-[#7b877f]">{note}</span><ArrowUpRight className="size-4 text-[#8a978e] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></div>
          
        </Link>
      ))}
    </section>
  )
}
