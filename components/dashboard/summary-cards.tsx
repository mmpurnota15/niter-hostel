import { BedDouble, DoorOpen, MessageSquareWarning, Users, type LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type Tone = 'primary' | 'success' | 'destructive'

type SummaryStat = {
  label: string
  value: number
  hint: string
  icon: LucideIcon
  tone: Tone
}

export function SummaryCards({
  metrics,
}: {
  metrics: {
    totalStudents: number
    totalRooms: number
    availableRooms: number
    pendingComplaints: number
  }
}) {
  const summaryStats: SummaryStat[] = [
    {
      label: 'Registered Students',
      value: metrics.totalStudents,
      hint: 'Student records in the database',
      icon: Users,
      tone: 'primary',
    },
    {
      label: 'Total Rooms',
      value: metrics.totalRooms,
      hint: 'Registered hostel rooms',
      icon: BedDouble,
      tone: 'primary',
    },
    {
      label: 'Rooms Marked Available',
      value: metrics.availableRooms,
      hint: 'Based on the room availability flag',
      icon: DoorOpen,
      tone: 'success',
    },
    {
      label: 'Pending Complaints',
      value: metrics.pendingComplaints,
      hint: 'Awaiting review',
      icon: MessageSquareWarning,
      tone: 'destructive',
    },
  ]

  const toneClasses: Record<Tone, string> = {
    primary: 'bg-accent text-accent-foreground',
    success: 'bg-success/10 text-success',
    destructive: 'bg-destructive/10 text-destructive',
  }

  return (
    <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {summaryStats.map(({ label, value, hint, icon: Icon, tone }) => (
        <Card key={label}>
          <CardContent className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium text-muted-foreground">{label}</p>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
              <p className="text-xs text-muted-foreground">{hint}</p>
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
