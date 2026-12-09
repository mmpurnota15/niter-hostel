import { BedDouble, MessageSquareWarning, UtensilsCrossed, Users, type LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { dashboardMetrics, mealsServedToday } from '@/lib/hostel-data'

type Tone = 'primary' | 'success' | 'destructive'

type SummaryStat = {
  label: string
  value: number
  hint?: string
  icon: LucideIcon
  tone: Tone
}

const toneClasses: Record<Tone, string> = {
  primary: 'bg-accent text-accent-foreground',
  success: 'bg-success/10 text-success',
  destructive: 'bg-destructive/10 text-destructive',
}

const summaryStats: SummaryStat[] = [
  {
    label: 'Total Students',
    value: dashboardMetrics.totalStudents,
    hint: 'Enrolled residents',
    icon: Users,
    tone: 'primary',
  },
  {
    label: 'Rooms Available',
    value: dashboardMetrics.roomsAvailable,
    hint: 'Beds ready for check-in',
    icon: BedDouble,
    tone: 'success',
  },
  {
    label: 'Pending Complaints',
    value: dashboardMetrics.pendingComplaints,
    hint: 'Awaiting warden review',
    icon: MessageSquareWarning,
    tone: 'destructive',
  },
  {
    label: 'Total Meals Served Today',
    value: mealsServedToday,
    icon: UtensilsCrossed,
    tone: 'primary',
  },
]

export function SummaryCards() {
  return (
    <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaryStats.map(({ label, value, hint, icon: Icon, tone }) => (
        <Card key={label}>
          <CardContent className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
              {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            </div>
            <span
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-lg',
                toneClasses[tone],
              )}
            >
              <Icon aria-hidden="true" className="size-5" />
            </span>
          </CardContent>
        </Card>
      ))}
    </section>
  )
}
