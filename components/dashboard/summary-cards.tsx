import Link from 'next/link'
import { BedDouble, MessageSquareWarning, Users, UserRoundCog, type LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type Tone = 'primary' | 'success' | 'destructive'

type SummaryStat = {
  label: string
  value: number
  icon: LucideIcon
  tone: Tone
  href: string
}

export function SummaryCards({
  metrics,
}: {
  metrics: {
    totalStudents: number
    totalRooms: number
    totalStaff: number
    totalComplaints: number
  }
}) {
  const summaryStats: SummaryStat[] = [
    { label: 'Students', value: metrics.totalStudents, icon: Users, tone: 'primary', href: '#active-students' },
    { label: 'Rooms', value: metrics.totalRooms, icon: BedDouble, tone: 'success', href: '/dashboard/rooms' },
    { label: 'Staff', value: metrics.totalStaff, icon: UserRoundCog, tone: 'primary', href: '#staff-directory' },
    { label: 'Complaints', value: metrics.totalComplaints, icon: MessageSquareWarning, tone: 'destructive', href: '#recent-complaints' },
  ]

  const toneClasses: Record<Tone, string> = {
    primary: 'bg-accent text-accent-foreground',
    success: 'bg-success/10 text-success',
    destructive: 'bg-destructive/10 text-destructive',
  }

  return (
    <section aria-label="Hostel totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaryStats.map(({ label, value, icon: Icon, tone, href }) => (
        <Link key={label} href={href} aria-label={`${label}: ${value}. Open ${label.toLowerCase()} section`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="h-full transition-colors group-hover:border-primary/50 group-hover:bg-accent/30">
            <CardContent className="flex items-center justify-between gap-4 py-5">
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
                <p className="text-xs text-muted-foreground">Click to view</p>
              </div>
              <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', toneClasses[tone])}>
                <Icon aria-hidden="true" className="size-5" />
              </span>
            </CardContent>
          </Card>
        </Link>
      ))}
    </section>
  )
}
